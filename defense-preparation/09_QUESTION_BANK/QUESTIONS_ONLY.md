# Question Bank — Questions Only (practice version)

Levels: **L1** beginner · **L2** how it works in our project · **L3** justify + alternatives · **L4** examiner challenge.
`[G]` = general knowledge, not specific to our implementation. Questions marked ★ have a full answer card in `ANSWERS_AND_EXPLANATIONS.md`; the rest have short answers there.

## Q-GEN General and business
1. ★ L1 In two minutes, what does your project do and what part of it is your work?
2. L1 What problem does it solve for an online shop?
3. ★ L2 Trace one request from the browser to the database and back.
4. L2 Who are the users of the platform?
5. L3 Which part of the project are you most proud of, and why?
6. ★ L4 What is the single biggest limitation of your project today?
7. L4 If you had two more weeks, what would you do first?

## Q-APP Application, API, database
8. L1 What are the four services and what does each do?
9. L2 What happens when a user presses "Place order"?
10. ★ L3 How do you prevent two customers buying the last item at the same time?
11. L2 What does the payment service return for a declined card, and why that code?
12. L2 Is the selected payment method stored? Where?
13. L2 Where is the shopping cart stored?
14. L3 Each request opens a new database connection. Is that a problem?
15. L1 Is there authentication?
16. L2 What happens to checkout if the payment service is down?
17. L3 What does `init.sql` do if it runs twice?

## Q-DOCK Docker and Compose
18. L1 [G] Image vs container?
19. ★ L2 Why multi-stage Dockerfiles, and what is in the final image?
20. L2 Why does the container run as UID 10001?
21. ★ L3 Why one gunicorn worker with 8 threads instead of several workers?
22. L2 Why does only Nginx publish a port in compose?
23. L2 What does `depends_on: condition: service_healthy` do?
24. L3 Why not tag images with `latest`?
25. L4 How would you make the images smaller and more secure?

## Q-NET Nginx and networking
26. L1 [G] What is a reverse proxy?
27. ★ L2 Explain `limit_req zone=payment_limit burst=20 nodelay`.
28. ★ L4 Does your rate limit protect checkouts made from the storefront?
29. L3 Why plain Nginx instead of an Ingress controller?
30. L2 How do services find each other inside Kubernetes?
31. L2 What ports does each component use?
32. L4 Behind the ALB, every client has the ALB's IP. What happens to per-IP rate limiting?

## Q-K8S Kubernetes and scaling
33. ★ L1 Readiness vs liveness probe?
34. ★ L2 How does the HPA decide how many pods to run? Do the maths for our rehearsal.
35. L2 Why is there no `replicas:` in `web.yaml`?
36. ★ L3 Why does scale-down take a couple of minutes?
37. L2 Why does the HPA need CPU requests?
38. L2 What do `maxSurge: 1` and `maxUnavailable: 0` do?
39. L2 What is a PodDisruptionBudget for?
40. L3 Why k3s/k3d instead of minikube or EKS?
41. L3 What does Kustomize give you over plain YAML?
42. L4 Why does `search` scale but `payment` does not?
43. L4 Is Kubernetes overkill for four services?
44. L4 What happens if the node running Postgres dies (local)?

## Q-MON Monitoring
45. L1 [G] What are the four golden signals?
46. ★ L2 How does an alert go from inactive to pending to firing? Use ShopHighErrorRate.
47. L2 How does Prometheus know which pods to scrape?
48. ★ L4 Who is notified when an alert fires?
49. L3 How is the metric gate query different from the alert query?
50. L3 How would you find why one checkout failed yesterday?

## Q-CICD Jenkins
51. L1 [G] CI vs CD?
52. ★ L2 Walk through the 7 stages and what each catches.
53. L2 What triggers a pipeline run?
54. L3 Why is Lint before Build?
55. ★ L3 Why Jenkins and not GitHub Actions?
56. L2 Where do the images go today, and what changes for AWS?
57. L3 Why mount the Docker socket instead of Docker-in-Docker? Risk?
58. L4 Your Deploy stage edits `kustomization.yaml` but never commits it. What is the consequence?
59. L2 How is Jenkins itself configured?
60. L4 When did the pipeline last run green? On which code?

## Q-RB Rollback
61. ★ L2 Explain your five rollback layers.
62. ★ L2 How did you prove zero downtime?
63. L3 What exactly does `kubectl rollout undo` restore?
64. ★ L4 A release passes readiness but shows wrong prices. What happens?
65. L4 A release includes a database schema change and fails. Can you roll back?
66. L2 Why does the pipeline only roll back if `DEPLOYED == 'true'`?

## Q-TF Terraform and cloud
67. L1 [G] What is Infrastructure as Code?
68. ★ L2 What is the Terraform state, and where is yours?
69. L2 How do you stop two people applying at the same time?
70. ★ L4 Did you deploy to AWS? What did the emulator prove and not prove?
71. L3 Why no NAT gateway? What is the consequence?
72. L3 Why EC2 + k3s and not EKS?
73. L2 How does traffic reach the pods on AWS?
74. L2 How does the app reach RDS without changing its code?
75. L3 `count` vs `for_each`?
76. L4 Someone changed a security group in the console. What happens on the next plan?
77. L4 How would you add HTTPS?
78. L3 How do you keep AWS costs under control?

## Q-ANS Ansible
79. L1 [G] What does agentless mean?
80. ★ L2 What is idempotency and how would you prove it in your playbook?
81. L3 Why Ansible after Terraform instead of doing everything in Terraform?
82. L2 How does Ansible get the server IPs?
83. L2 How are secrets passed to Ansible?
84. L4 Has the playbook ever run against real servers?

## Q-SEC Security and secrets
85. L2 Where is the database password in each environment?
86. ★ L3 Are Kubernetes Secrets encrypted?
87. L3 List three security controls you implemented and three gaps.
88. L4 Who can reach Jenkins, and what can Jenkins do to the host?

## Q-SCALE Reliability and scale
89. ★ L4 Users grow 10×. What breaks first and how do you fix it?
90. L3 Where are your single points of failure?
91. L4 What happens if Prometheus is down during a deploy?

## Q-DEMO Live demo
92. L2 What will you show, and what proves it worked?
93. L4 Break something now and show recovery.
94. L4 Your demo script failed live. What do you do?

## Q-TEAM Team and decisions
95. L2 Who did which part? (Answer only with the agreed ownership matrix.)
96. L3 Which decision would you change if you started again?
97. L4 Which parts of the code were written with AI assistance, and how did you verify them?
