
import { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import {
  Calculator, IndianRupee, Percent, CalendarDays,
  RotateCcw, Wallet, TrendingUp, Download, SlidersHorizontal
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

function calculateEmi(principal, annualRate, months) {
  if (annualRate === 0) return principal / months;

  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);

  return principal * monthlyRate * factor / (factor - 1);
}

function LoanSlider({ label, value, min, max, step, onChange, format }) {
  const sliderValue = Math.min(max, Math.max(min, Number(value) || min));

  return (
    <div className="slider-control">
      <div className="slider-heading">
        <span>{label}</span>
        <strong>{format(sliderValue)}</strong>
      </div>

      <input
        className="loan-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        onChange={e => onChange(e.target.value)}
        aria-label={`${label} slider`}
      />

      <div className="slider-limits">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');

  const result = useMemo(() => {
    const p = Number(amount);
    const r = Number(rate);
    const y = Number(years);

    const nextErrors = {};

    if (!amount.trim() || !Number.isFinite(p) || p <= 0) {
      nextErrors.amount = 'Enter a loan amount greater than 0.';
    } else if (p > 1000000000) {
      nextErrors.amount = 'Loan amount must be ₹1,00,00,00,000 or less.';
    }

    if (!rate.trim() || !Number.isFinite(r) || r < 0) {
      nextErrors.rate = 'Enter an interest rate of 0% or more.';
    } else if (r > 100) {
      nextErrors.rate = 'Interest rate cannot exceed 100%.';
    }

    if (!years.trim() || !Number.isFinite(y) || y <= 0) {
      nextErrors.years = 'Enter a tenure greater than 0.';
    } else if (y > 30) {
      nextErrors.years = 'Tenure cannot exceed 30 years.';
    }

    if (Object.keys(nextErrors).length) {
      return { errors: nextErrors, valid: false };
    }

    const months = Math.round(y * 12);
    const emi = calculateEmi(p, r, months);
    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - p);

    const principalPercent = (p / totalPayment) * 100;
    const interestPercent = (totalInterest / totalPayment) * 100;

    return {
      valid: true,
      emi,
      principal: p,
      totalInterest,
      totalPayment,
      months,
      principalPercent,
      interestPercent
    };
  }, [amount, rate, years]);

  function reset() {
    setAmount('');
    setRate('');
    setYears('');
  }

  function downloadPDF() {
    if (!result.valid) return;

    const doc = new jsPDF();

    doc.setFillColor(30, 75, 65);
    doc.rect(0, 0, 210, 42, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(23);
    doc.text('Finwise', 18, 19);

    doc.setFontSize(12);
    doc.text('Loan EMI Calculation Report', 18, 30);

    doc.setTextColor(45, 55, 65);
    doc.setFontSize(11);

    doc.text('LOAN DETAILS', 18, 58);

    doc.setDrawColor(220, 225, 225);
    doc.line(18, 63, 192, 63);

    const details = [
      ['Loan Amount', currency.format(result.principal)],
      ['Annual Interest Rate', `${rate}%`],
      ['Loan Tenure', `${years} years`],
      ['Number of Monthly Instalments', `${result.months} months`]
    ];

    let y = 75;

    details.forEach(([label, value]) => {
      doc.setFont(undefined, 'normal');
      doc.text(label, 18, y);

      doc.setFont(undefined, 'bold');
      doc.text(value, 192, y, { align: 'right' });

      y += 13;
    });

    y += 8;
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('REPAYMENT SUMMARY', 18, y);

    y += 8;
    doc.line(18, y, 192, y);
    y += 13;

    const summary = [
      ['Monthly EMI', currency.format(result.emi)],
      ['Principal Amount', currency.format(result.principal)],
      ['Total Interest', currency.format(result.totalInterest)],
      ['Total Repayment', currency.format(result.totalPayment)]
    ];

    summary.forEach(([label, value], index) => {
      doc.setFont(undefined, index === 3 ? 'bold' : 'normal');
      doc.text(label, 18, y);
      doc.text(value, 192, y, { align: 'right' });
      y += 13;
    });

    y += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(110, 110, 110);
    doc.text(
      'Note: This report provides an indicative EMI estimate. Actual lender',
      18, y
    );
    doc.text(
      'calculations may vary due to fees, dates and loan terms.',
      18, y + 6
    );

    doc.save('Finwise-Loan-EMI-Report.pdf');
  }

  const hasAnyInput = amount !== '' || rate !== '' || years !== '';
  const visibleErrors = hasAnyInput ? result.errors || {} : {};

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">
            <Calculator size={20} />
          </span>
          <span>Finwise</span>
        </div>
        <span className="top-note">SIMPLE MONEY TOOLS</span>
      </header>

      <section className="intro">
        <div className="eyebrow">PLAN WITH CONFIDENCE</div>
        <h1>Loan EMI <span>Calculator</span></h1>
        <p>Understand your monthly commitment before you borrow.</p>
      </section>

      <section className="calculator-card" aria-label="Loan EMI calculator">
        <div className="form-panel">
          <div className="panel-heading">
            <div>
              <h2>Loan details</h2>
              <p>Enter your loan information below.</p>
            </div>

            <button className="reset-button" onClick={reset} type="button">
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          <div className="field">
            <label htmlFor="amount">Loan amount</label>
            <div className={`input-wrap ${visibleErrors.amount ? 'invalid' : ''}`}>
              <IndianRupee size={18} />
              <input
                id="amount"
                type="number"
                min="1"
                max="1000000000"
                step="1000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Enter loan amount"
              />
            </div>
            {visibleErrors.amount && (
              <small className="error">{visibleErrors.amount}</small>
            )}
          </div>

          <LoanSlider
            label="Adjust loan amount"
            value={amount}
            min={0}
            max={10000000}
            step={10000}
            onChange={setAmount}
            format={value => currency.format(value)}
          />

          <div className="field">
            <label htmlFor="rate">Annual interest rate</label>
            <div className={`input-wrap ${visibleErrors.rate ? 'invalid' : ''}`}>
              <Percent size={18} />
              <input
                id="rate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={rate}
                onChange={e => setRate(e.target.value)}
                placeholder="Enter interest rate"
              />
              <span className="suffix">% p.a.</span>
            </div>
            {visibleErrors.rate && (
              <small className="error">{visibleErrors.rate}</small>
            )}
          </div>

          <LoanSlider
            label="Adjust interest rate"
            value={rate}
            min={0}
            max={30}
            step={0.1}
            onChange={setRate}
            format={value => `${Number(value).toFixed(1)}%`}
          />

          <div className="field">
            <label htmlFor="years">Loan tenure</label>
            <div className={`input-wrap ${visibleErrors.years ? 'invalid' : ''}`}>
              <CalendarDays size={18} />
              <input
                id="years"
                type="number"
                min="0.0834"
                max="30"
                step="0.5"
                value={years}
                onChange={e => setYears(e.target.value)}
                placeholder="Enter tenure in years"
              />
              <span className="suffix">Years</span>
            </div>
            {visibleErrors.years && (
              <small className="error">{visibleErrors.years}</small>
            )}
          </div>

          <LoanSlider
            label="Adjust loan tenure"
            value={years}
            min={1}
            max={30}
            step={0.5}
            onChange={setYears}
            format={value => `${value} years`}
          />

          <div className="hint">
            <span className="hint-dot" />
            All values are used only in this calculator.
          </div>
        </div>

        <div className="result-panel">
          <div className="result-label">YOUR MONTHLY EMI</div>

          <div className="emi-value">
            {result.valid ? currency.format(result.emi) : '—'}
          </div>

          <div className="result-caption">
            Estimated fixed monthly payment
          </div>

          <div className="divider" />

          <div className="breakdown-title">Repayment summary</div>

          <div className="summary-row">
            <span><Wallet size={16} /> Principal amount</span>
            <strong>
              {result.valid ? currency.format(result.principal) : '—'}
            </strong>
          </div>

          <div className="summary-row">
            <span><TrendingUp size={16} /> Total interest</span>
            <strong className="interest">
              {result.valid ? currency.format(result.totalInterest) : '—'}
            </strong>
          </div>

          <div className="summary-row total-row">
            <span>Total repayment</span>
            <strong>
              {result.valid ? currency.format(result.totalPayment) : '—'}
            </strong>
          </div>

          <div className="tenure-note">
            {result.valid
              ? `${result.months} monthly instalments`
              : 'Enter valid details to see your estimate.'}
          </div>

          {result.valid && (
            <>
              <div className="chart-section">
                <h3>Repayment Breakdown</h3>

                <div className="chart-content">
                  <div
                    className="donut-chart"
                    style={{
                      '--principal': `${result.principalPercent}%`
                    }}
                    role="img"
                    aria-label={`Principal ${result.principalPercent.toFixed(1)} percent and interest ${result.interestPercent.toFixed(1)} percent`}
                  >
                    <div className="donut-hole">
                      <span>TOTAL REPAYMENT</span>
                      <strong>{currency.format(result.totalPayment)}</strong>
                    </div>
                  </div>

                  <div className="chart-legend">
                    <div className="legend-item">
                      <span className="legend-swatch principal-swatch" />
                      <div>
                        <span>Principal</span>
                        <strong>{currency.format(result.principal)}</strong>
                        <small>{result.principalPercent.toFixed(1)}%</small>
                      </div>
                    </div>

                    <div className="legend-item">
                      <span className="legend-swatch interest-swatch" />
                      <div>
                        <span>Total Interest</span>
                        <strong>{currency.format(result.totalInterest)}</strong>
                        <small>{result.interestPercent.toFixed(1)}%</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                className="download-pdf-button"
                type="button"
                onClick={downloadPDF}
              >
                <Download size={17} />
                Download PDF Report
              </button>
            </>
          )}
        </div>
      </section>

      <footer>
        EMI estimates are indicative. Actual lender calculations may vary due to fees, dates, and loan terms.
      </footer>
      <Analytics />
    </main>
  );
}
