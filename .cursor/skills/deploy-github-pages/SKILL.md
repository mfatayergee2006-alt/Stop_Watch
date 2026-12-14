---
name: deploy-github-pages
description: Use when the user asks to publish a Vite React project to GitHub Pages.
---
# Deploy to GitHub Pages

## Instructions
- Use the repository name as the base path.

## Workflow
1. Set base in vite.config.js to "/<repo-name>/".
2. Run: npm i -D gh-pages
3. Add "predeploy" and "deploy" scripts to package.json.
4. Run: npm run build, then check dist/index.html contains the base path.
5. Run: npm run deploy
6. Tell the user to set Pages branch to gh-pages.

## Constraints
- Do not change the app code.
- Repository name is case sensitive.

## Output
A short summary of what changed and the final site link.