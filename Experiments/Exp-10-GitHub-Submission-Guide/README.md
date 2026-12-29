# Experiment 10: Push MongoDB + Express Project to GitHub

## Aim
Push your MongoDB + Express project to GitHub with:
- Proper `README.md`
- `.gitignore` (excluding `node_modules/` and `.env`)
- Clean modular folder structure

## Repository URL
https://github.com/muskanmaddheshiya03-code/FSD-3RDSEM.git

## Clean Modular Reference Project
See [`Assignments/Assignment-05-Student-Records-MongoDB-API`](../../Assignments/Assignment-05-Student-Records-MongoDB-API) for the complete MVC-structured MongoDB + Express project with:
```
├── config/db.js
├── controllers/studentController.js
├── models/Student.js
├── routes/studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Git Commands Used
```bash
git init
git add .
git commit -m "Complete FSD Workshop-I experiments, assignments, and mini project"
git branch -M main
git remote add origin https://github.com/muskanmaddheshiya03-code/FSD-3RDSEM.git
git push -u origin main
```

## Checklist
- [x] `.gitignore` ignores `node_modules/` and `.env`
- [x] `.env.example` documents required environment variables without secrets
- [x] Comprehensive `README.md` with setup instructions and API usage
- [x] Clean folder structure (MVC separation)
- [x] Pushed to GitHub repository
