# Pack 08 — Ansible

Owner: [member]

1. **Overview:** a 4-play playbook with 5 roles that turns Terraform's Ubuntu VMs into a k3s cluster and connects the app to RDS.
2. **Role:** configuration after provisioning.
3. **Why:** Terraform creates infrastructure; something idempotent must configure what runs inside it.
4. **Location:** `ansible/site.yml`, `ansible.cfg`, `requirements.yml`, `inventory/README.md`, `group_vars/all/main.yml`, `vault.yml.example`, `roles/{common,k3s_server,k3s_agent,platform,app_config}/tasks/main.yml`, `wait-for-hosts.yml`.
5. **Code:** common: packages, timezone, sysctl for K8s networking, `br_netfilter`, disable SSH password logins, unattended upgrades. k3s_server: install (skipped if installed), wait for token, share it as a host fact, wait for node Ready, write kubeconfig with the public IP. k3s_agent: join with the token. platform (localhost via K8s API): wait for nodes, Grafana secret once, Helm repo, kube-prometheus-stack, apply `monitoring/`. app_config: require `db_password`, namespace, Service `db` ExternalName → RDS, Secret `db-credentials` (`sslmode=require`), ConfigMap `shop-env` (`IMAGE_BASE_URL`).
6. **Flow:** Terraform writes inventory + `group_vars/all/tf.yml` → `ansible-playbook site.yml -e db_password=…` → kubeconfig for Jenkins → `shop-pipeline TARGET_ENV=aws`.
7. **Inputs/outputs:** inventory, tf vars, DB password → configured nodes, kubeconfig, K8s objects.
8. **Dependencies:** SSH key, Terraform outputs, collections in `requirements.yml` (kubernetes.core etc.).
9. **Technologies:** Ansible roles, kubernetes.core k8s/helm modules, Vault.
10. **Why appropriate:** agentless over SSH, readable YAML, idempotent modules.
11. **Alternatives:** cloud-init user data, Terraform provisioners (discouraged), Chef/Puppet (agents), k3sup.
12. **Config:** `k3s_channel: stable`, optional `k3s_version` pin, `timezone: Africa/Cairo`, `kubeconfig_out`.
13. **Run/test:** static: `ansible-inventory --graph`, `ansible-playbook site.yml --syntax-check`, `--list-tasks` (done 3 Dec). Real run needs real hosts.
14. **What can fail:** SSH unreachable (SG/admin CIDR), token timing, Helm repo network, wrong kubeconfig address.
15. **Debug:** `-vvv`, `--start-at-task`, `ansible -m ping all`.
16. **Security:** password via `-e` from Jenkins credential or Vault; `no_log` on sensitive tasks; SSH keys only.
17. **Implemented vs missing:** **never run on real hosts**; no Molecule tests.
18. **Beginner:** Terraform gives you empty new flats; Ansible is the team that moves in the furniture the same way in every flat, and if you send them again, they don't buy a second sofa.
19. **Advanced:** idempotency through modules and guards (`creates`, `changed_when`); a second run should report `changed=0`; the last play runs on localhost against the K8s API, not over SSH.
20. **Questions:** What is agentless? What is idempotent and how do you prove it? Why not do it in Terraform? How does the app reach RDS without code change? How are secrets handled? What is the inventory and who writes it?
