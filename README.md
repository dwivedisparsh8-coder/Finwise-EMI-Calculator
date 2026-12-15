# Loan EMI Calculator

A responsive React + Vite web app that estimates a loan's monthly EMI, total interest, and total repayment.

## Features

- Inputs for loan amount, annual interest rate, and tenure in years.
- Input validation with helpful inline error messages.
- EMI calculation using the standard reducing-balance formula.
- Handles a 0% interest rate.
- Displays monthly EMI, principal, total interest, and total repayment.
- Reset button and responsive layout for mobile and desktop.

## EMI formula

For a non-zero monthly interest rate:

`EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`

Where:
- `P` = principal loan amount
- `r` = monthly interest rate (annual rate / 12 / 100)
- `n` = number of monthly instalments

When the interest rate is 0%, EMI is `P / n`.

## Run locally

Requires Node.js (18+ recommended).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Publish to GitHub

Create an empty repository on GitHub, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Build loan EMI calculator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/loan-emi-calculator.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Notes

This is an estimate for learning and planning purposes. Actual lender EMI calculations can vary based on fees, payment dates, and loan-specific terms.
