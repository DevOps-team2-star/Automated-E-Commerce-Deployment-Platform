# Pack 07 — Terraform (AWS infrastructure as code)

Owner: [member]

1. **Overview:** five modules build VPC, EC2 k3s nodes, RDS, S3 and ALB in eu-central-1; remote state in S3.
2. **Role:** reproducible cloud environment; inputs for Ansible.
3. **Why:** no hand-built servers; create and destroy on demand to control cost.
4. **Location:** `terraform/bootstrap/`, `terraform/envs/demo/{main,variables,outputs,versions}.tf`, `demo.tfvars`, `templates/*.tftpl`, `terraform/modules/*`, `terraform/emulator.sh`, `jenkins/Jenkinsfile.infra`, `Jenkinsfile.emulator`.
5. **Code:** `versions.tf`: Terraform ≥ 1.10, AWS ≥ 5.70 < 6.0; S3 backend `use_lockfile = true`, `encrypt = true`; dynamic `endpoints` when `aws_endpoint` is set (emulator). `main.tf`: network (`az_count = 2`), compute, `database` with `count = var.enable_rds ? 1 : 0`, storage, `loadbalancer` with `count`; `local_file` writes inventory and tf vars for Ansible. Modules: network (VPC, IGW, public + private subnets, public route table; no NAT), compute (key pair, node SG: SSH from `admin_cidr`, node-to-node, egress; server + `agent_count` agents, Ubuntu 24.04), database (subnet group, SG from nodes, RDS postgres, gp3 20 GB, encrypted, private, 1-day backups, `skip_final_snapshot`, no deletion protection), storage (random suffix bucket, public-read policy, uploads images, `force_destroy`), loadbalancer (ALB SG, ALB, target group on node port with `/healthz`, HTTP listener 80).
6. **Flow:** bootstrap once → init with backend config → plan → apply → outputs + generated Ansible files → destroy (nightly job).
7. **Inputs/outputs:** variables (region, sizes, `admin_cidr`, `db_password`, toggles) → AWS resources, outputs (IPs, RDS endpoint, bucket, ALB DNS), Ansible files.
8. **Dependencies:** AWS credentials (or emulator on :4566), SSH key pair `~/.ssh/ecom-demo`.
9. **Technologies:** Terraform, AWS provider, random, local providers, MiniStack.
10. **Why appropriate:** declarative, plan before change, modules reusable, huge AWS coverage.
11. **Alternatives:** CloudFormation/CDK (AWS-only), Pulumi (general languages), OpenTofu (open fork).
12. **Config:** `demo.tfvars`; secrets via `TF_VAR_db_password`, `TF_VAR_admin_cidr` from Jenkins; validations (project regex, `admin_cidr` not 0.0.0.0/0, `agent_count` 0–3, password rules).
13. **Run/test:** `./scripts/emulator-up.sh` then `./terraform/emulator.sh cycle` (apply → verify → destroy). Real AWS: `infra-apply` job **only with explicit approval**.
14. **What can fail:** provider download hang (WSL IPv6 → disable IPv6), missing env for emulator credentials, state lock left behind, real AWS quotas/AMI lookup.
15. **Debug:** `terraform plan`, `terraform state list`, `TF_LOG=DEBUG`, check `/tmp/backend-emulator.hcl`.
16. **Security:** RDS private and encrypted; SSH only from admin CIDR; state encrypted and versioned; DB password does live in state (encrypted bucket); ALB HTTP only.
17. **Implemented vs missing:** applied on emulator only (47 resources); no real AWS run; no TLS; single-AZ RDS.
18. **Beginner:** Terraform is an architect's blueprint the cloud builds automatically; destroying it erases everything it built, and the "state" is the list of what was built.
19. **Advanced:** `count` vs `for_each` (agents by count; subnets keyed); native S3 lockfile replaced DynamoDB locking in Terraform 1.10+; bootstrap is separate so destroy never deletes state; `default_tags` tag everything for cost tracking; `CLI -var` overrides tfvars but `TF_VAR_*` does not (we hit this in testing, fixed with `TF_EXTRA_ARGS`).
20. **Questions:** What is state? Why remote? How is locking done? What does `plan` show? What happens if someone changes a resource in the console (drift)? Why no NAT? Why EC2 + k3s not EKS? What did the emulator prove and not prove? How would you add HTTPS?
