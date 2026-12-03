# Part 8 explained — Ansible (configuration management)

## Why this part exists
Terraform gives you **empty servers**. Something must turn them into a Kubernetes cluster with monitoring
and the app's configuration. That's Ansible: it logs into the servers over SSH (agentless — nothing to
install on them first) and applies a described state. The key property is **idempotency**: run it twice, the
second run changes nothing (`changed=0`).

```
Terraform --writes--> ansible/inventory/aws.ini + group_vars/all/tf.yml
Ansible   --SSH-----> every node: common
                      server:     k3s_server  (installs k3s, saves the join token + kubeconfig)
                      agents:     k3s_agent   (joins the cluster)
          --kube API-> localhost:  platform (kube-prometheus-stack) + app_config (DB secret, S3 URL)
```

Because emulated EC2 instances aren't real servers, the real run needs real AWS. Here we verify the
playbooks statically (syntax, inventory, task list); the same roles' effects are already proven locally
(monitoring in Part 4, app config in Part 3).

## File-by-file (all under `ansible/`)

### `ansible.cfg`, `inventory/`, `group_vars/all/main.yml`
[ansible.cfg](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/ansible.cfg) ·
[main.yml](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/group_vars/all/main.yml)

`ansible.cfg` points at the generated inventory, enables SSH pipelining (faster) and 10 parallel forks.
`main.yml` holds shared variables: k3s release channel (`stable`), timezone `Africa/Cairo`, and where to
write the kubeconfig. `db_password` is empty on purpose — it's passed with `-e` from the Jenkins credential,
or from an **Ansible Vault**-encrypted file (`vault.yml.example` shows the pattern). No secret is committed.

### `site.yml`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/site.yml)

The master playbook, four plays in order: `common` on all nodes → `k3s_server` on the server → `k3s_agent`
on the agents → `platform` + `app_config` on `localhost` (they talk to the Kubernetes API with the
kubeconfig the server role fetched).

### `wait-for-hosts.yml`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/wait-for-hosts.yml)

Brand-new EC2 instances need a minute before SSH answers. It waits for SSH, then `cloud-init status --wait`.

### `roles/common`
[tasks](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/common/tasks/main.yml) ·
[handlers](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/common/handlers/main.yml)

Base OS setup on every node: packages (curl, jq, unattended-upgrades…), timezone, the kernel settings
Kubernetes needs (`ip_forward`, `br_netfilter`), **SSH password logins disabled**, automatic security updates.
Tasks that only sometimes need to run use `changed_when`/`when` so they stay idempotent. **Handlers**
(`Reload sysctl`, `Restart ssh`) run only if a task notified them.

### `roles/k3s_server`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/k3s_server/tasks/main.yml)

Installs k3s with the official script, Traefik disabled (we use our own Nginx) and the server's public IP in
the TLS SANs. `creates: /usr/local/bin/k3s` makes it **skip when already installed** (idempotent). Then waits
for the node token and the node to be Ready, stores the token as a host fact for the agents, and writes a
**kubeconfig on the controller** with the address rewritten from `127.0.0.1` to the public IP — that file is
what Jenkins/kubectl use to reach the AWS cluster.

### `roles/k3s_agent`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/k3s_agent/tasks/main.yml)

Joins each agent using `K3S_URL` (server's **private** IP) and the token from the server's host fact. `no_log`
keeps the token out of the output. `creates:` again makes it idempotent.

### `roles/platform`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/platform/tasks/main.yml)

Runs from the controller via the Kubernetes API: waits until all nodes are Ready, creates the `monitoring`
namespace, creates the Grafana admin secret **once** with a random password, installs
`kube-prometheus-stack` with the **same `monitoring/values.yaml` as the local cluster**, then applies the
shop's ServiceMonitors, alerts and dashboards.

### `roles/app_config`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/ansible/roles/app_config/tasks/main.yml)

The environment-specific objects that come from Terraform outputs: the `shop` namespace, the Service `db`
as an **ExternalName pointing to the RDS endpoint** (so the apps use the same host name `db` as locally),
the `db-credentials` secret (`sslmode=require` because RDS needs TLS), and the ConfigMap with the S3 image URL.
It first **asserts** a password was passed, so it fails with a clear message instead of a half-configured app.

## Ansible words in one minute
| Word | Meaning here |
|---|---|
| inventory | the list of servers (generated by Terraform) |
| play / task | a play maps hosts to roles; a task is one action |
| role | a reusable folder of tasks (`common`, `k3s_server`, …) |
| handler | runs only when notified by a changed task |
| idempotent | running twice changes nothing |
| vault | encrypts secrets in files |
| `--check --diff` | dry run showing what would change |

## How to demo this part (2 min)
1. `ansible-inventory -i ansible/inventory/aws.ini --graph` — show `server`, `agents`, `k3s`.
2. `ansible-playbook ansible/site.yml --list-tasks` — show the four plays and their roles.
3. Open `roles/k3s_server/tasks/main.yml` and point at `creates:` ("this is why a second run is `changed=0`").
4. Show `vault.yml.example` and explain Vault.

## 5 questions an instructor is likely to ask
**1. Why Ansible after Terraform — can't Terraform install k3s too?**
Terraform creates infrastructure (what exists); Ansible configures what runs *inside* it. Each tool does its
job and the generated inventory is the hand-off.

**2. What does "agentless" mean?**
Ansible needs nothing installed on the servers; it connects over SSH and runs modules.

**3. What is idempotency and how did you achieve it?**
Same result no matter how often you run it. `creates:` skips the k3s install, `when`/`changed_when` guard
command tasks, and modules like `apt`/`copy` only change when needed. The proof is `changed=0` on run two.

**4. How do you handle secrets?**
Never in Git. The DB password is passed with `-e` from a Jenkins credential, or kept in an Ansible Vault file;
`no_log` hides tokens and passwords in output.

**5. How does the app reach RDS?**
`app_config` creates a Service named `db` of type ExternalName pointing at the RDS hostname, plus a secret with
the connection URL (`sslmode=require`). The app code is unchanged — it still connects to host `db`.
