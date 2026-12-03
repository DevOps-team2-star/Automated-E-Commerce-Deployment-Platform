# Part 7 explained — Terraform (Infrastructure as Code on AWS)

## Why this part exists
Parts 1–6 run on the laptop. The project's goal is an environment you can build **from nothing, in
minutes, the same way every time** — and delete again so it costs almost nothing. Clicking in the AWS
console can't do that (it's slow, not repeatable, nobody remembers what was clicked). Terraform turns the
whole environment — network, servers, database, load balancer, storage — into text files in Git.

- `terraform apply` = build everything
- `terraform destroy` = delete everything
- `terraform plan` = show what *would* change, without touching anything

Per `CLAUDE.md`, real AWS is postponed, so this part is tested against a **local AWS emulator
(MiniStack)**. The Terraform code is the same code that would run on real AWS; only the endpoint URL changes.
The emulator is not real AWS, so the "never apply without asking" rule applies to real AWS only.

## The big picture
```
terraform/bootstrap/   -> S3 bucket that stores Terraform's memory (state). Created once, never destroyed.
terraform/envs/demo/   -> the root module: calls the 5 modules below, writes files for Ansible
terraform/modules/
   network      VPC, 2 public + 2 private subnets, internet gateway, routes (no NAT = cheap)
   compute      1 k3s server (t3.medium) + N agents (t3.small), key pair, security group
   database     RDS PostgreSQL 16 in private subnets, reachable only from the k3s nodes
   storage      S3 bucket for product images (public read on images/*)
   loadbalancer ALB :80 -> Nginx NodePort 30080 on every node
```

## File-by-file

### `terraform/bootstrap/main.tf` + `terraform/bootstrap.sh`
[main.tf](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/bootstrap/main.tf) ·
[bootstrap.sh](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/bootstrap.sh)

Terraform needs a place to remember what it built (the *state file*). We keep it in S3, not on a laptop,
so Jenkins and teammates share the same truth. This tiny config creates that bucket
`ecommerce-devops-tfstate-<account-id>`:
- **versioning on** — every old state is kept, so a bad apply can be rolled back (rollback layer 5)
- **encryption + public access block** — state can contain secrets
- `prevent_destroy = true` — the demo destroy job can never delete it
- the script is **idempotent**: if the bucket already exists it does nothing

Why separate? Chicken-and-egg: the bucket must exist *before* Terraform can store state in it.

### `terraform/envs/demo/versions.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/envs/demo/versions.tf)

- pins Terraform `>= 1.10` and the AWS provider `>= 5.70, < 6.0` (no surprise upgrades)
- `backend "s3"` with **`use_lockfile = true`** — S3-native locking, so two people can't apply at once
  and no DynamoDB table is needed (this is the modern way; the old way needed DynamoDB)
- a `dynamic "endpoints"` block: if `aws_endpoint` is set (emulator), every service points to it;
  if empty, it's real AWS. **One code base, two targets.**
- `default_tags` puts `Project`, `Owner`, `Env`, `TTL`, `ManagedBy` on every resource (cost tracking)

### `terraform/envs/demo/variables.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/envs/demo/variables.tf)

The knobs. The interesting ones carry **validation** so mistakes fail early with a clear message:
- `admin_cidr` — must be a valid CIDR and **not** `0.0.0.0/0` (SSH only from your IP)
- `agent_count` — 0–3 (cost control)
- `db_password` — `sensitive`, ≥ 8 characters, no `/ @ " ` or spaces (RDS rules)
- `enable_rds`, `enable_alb` — booleans that switch whole modules on/off

### `terraform/envs/demo/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/envs/demo/main.tf)

Wires the modules together. Things worth pointing at:
- `count = var.enable_rds ? 1 : 0` — **conditional module**: RDS adds 5–10 min per apply, so tests skip it
- outputs of one module feed the next (`module.network.public_subnet_ids` → compute) — Terraform builds
  the dependency graph from these references
- two `local_file` resources + `templatefile()` **write `ansible/inventory/aws.ini` and
  `ansible/group_vars/all/tf.yml`** from real resource values — that is the hand-off to Part 8

### `terraform/modules/network/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/modules/network/main.tf)

VPC `10.0.0.0/16`; public subnets `10.0.0.0/24`, `10.0.1.0/24` (servers, ALB) and private subnets
`10.0.100.0/24`, … (RDS). `for_each` keyed by availability-zone name, so removing a zone only touches that
zone's subnets. **No NAT gateway on purpose** — it costs ~$35/month and nothing private needs the internet.

### `terraform/modules/compute/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/modules/compute/main.tf)

- AMI lookup for **Ubuntu 24.04** from Canonical (skipped when `ami_id` is given — emulator)
- one **server** instance, plus `count = var.agent_count` **agents**, spread across AZs
- security group with **separate rule resources**: SSH + Kubernetes API (6443) only from `admin_cidr`
  (`for_each` over `admin_ports`), node-to-node traffic from itself, all outbound
- root disk encrypted gp3; **IMDSv2 only** (`http_tokens = "required"`)

### `terraform/modules/database/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/modules/database/main.tf)

RDS PostgreSQL 16, `db.t4g.micro`, in the **private** subnets, `publicly_accessible = false`, and its
security group only accepts port 5432 **from the k3s nodes' security group**. For the demo:
`skip_final_snapshot = true` and `deletion_protection = false` so `destroy` never blocks and never leaves a
paid snapshot. `backup_retention_period = 1` keeps a daily backup while it lives.

### `terraform/modules/storage/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/modules/storage/main.tf)

Image bucket with a random suffix (names are global), `force_destroy = true`, a bucket policy making only
`images/*` publicly readable, and `for_each = fileset(...)` which **uploads every `.svg`** from
`assets/product-images/`. The storefront loads product pictures straight from S3.

### `terraform/modules/loadbalancer/main.tf`
[View](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/modules/loadbalancer/main.tf)

The "ELB" of the project: an Application Load Balancer on port 80 → target group on **NodePort 30080**
(the Nginx Service from Part 2/3) with a `/healthz` health check. A `dynamic "ingress"` block creates one
public rule per port in `public_ports`. A separate rule on the node security group allows 30080 **only from
the ALB** — nodes aren't reachable from the internet on that port otherwise.

### `terraform/emulator.sh` and `scripts/emulator-up.sh`
[emulator.sh](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/terraform/emulator.sh) ·
[emulator-up.sh](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/scripts/emulator-up.sh)

`emulator-up.sh` starts MiniStack in Docker on `localhost:4566`. `emulator.sh cycle` then runs the **same
modules**: bootstrap bucket → init → plan → apply → counts what the emulator holds (VPCs, subnets, instances,
S3 images, RDS, ALB) → prints outputs and the generated Ansible files → **destroy** → checks nothing is left.
Limit: emulated EC2 instances are records, not real servers, so Ansible/k3s are not run here.

## Terraform commands in one minute
| Command | What it does |
|---|---|
| `terraform init` | download providers, connect the S3 backend |
| `terraform fmt` / `validate` | style check / syntax + type check |
| `terraform plan` | diff between code and reality — **changes nothing** |
| `terraform apply` | build/modify to match the code |
| `terraform destroy` | delete everything it manages |
| `terraform output` | show values such as the ALB DNS name |
| `terraform state list` | list resources Terraform tracks |

## How to demo this part (2–3 min)
1. Show the folder tree: `bootstrap`, `modules/*`, `envs/demo`.
2. Run `./terraform/emulator.sh cycle` and narrate: bootstrap → plan → apply → counts → destroy.
3. Point at the generated `ansible/inventory/aws.ini`: "Terraform wrote Ansible's inventory."
4. Show a validation firing: `TF_EXTRA_ARGS="-var agent_count=9" ./terraform/emulator.sh apply` (a `TF_VAR_` env var would NOT work: demo.tfvars overrides it).
5. Show the S3 versioning of state as the infra-rollback story.

## 5 questions an instructor is likely to ask
**1. Why Terraform instead of clicking in the AWS console?**
Repeatable, reviewable in Git, and reversible. The same code builds the demo in minutes and destroys it
afterwards so it costs almost nothing; the console can't do that reliably.

**2. What is the state file and why is it in S3?**
It's Terraform's record of what it created, used to compute plans. In S3 it's shared (Jenkins + team),
versioned (old versions = rollback) and encrypted. It's created by `bootstrap/`, which is never destroyed.

**3. How do you stop two people applying at once?**
`use_lockfile = true` — S3-native state locking (a lock object next to the state). No DynamoDB needed in
modern Terraform.

**4. What's the difference between `count` and `for_each`, and where did you use each?**
`count` makes N copies by index (agents: `count = var.agent_count`, RDS on/off). `for_each` keys resources
by a name (subnets per AZ, images per file) so removing one item doesn't shift the others.

**5. How do you keep AWS cost low and avoid leaving things running?**
No NAT, no EKS, small instances, everything tagged `Project=ecommerce-devops`, `skip_final_snapshot` and
`force_destroy` so destroy never blocks, and a nightly `infra-destroy` Jenkins job at 23:00 Cairo time.
