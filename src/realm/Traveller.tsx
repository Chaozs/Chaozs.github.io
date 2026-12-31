import React from "react";

/** The visitor: a small cloaked figure with a flame for a head. */
const Traveller: React.FC = () => (
  <svg viewBox="0 0 60 110" aria-hidden="true">
    <circle cx="30" cy="26" r="29" fill="#ff9a3c" opacity=".16" />
    <g className="walker-legs" stroke="#120c0c" strokeWidth="6" strokeLinecap="round"><path d="M24 86V104" /><path d="M36 86V104" /></g>
    <path d="M30 40C17 42 12 60 9 90L19 86L25 93L31 87L38 93L43 86L51 90C48 60 43 42 30 40Z" fill="#33251f" stroke="#120c0c" strokeWidth="2.5" />
    <path d="M17 56C24 63 37 63 44 56" fill="none" stroke="#c9924f" strokeWidth="2.5" />
    <g className="walker-flame">
      <path d="M30 2C35 13 45 18 44 31C43 41 37 45 30 45C22 45 16 40 16 31C16 23 22 20 23 11C26 13 29 8 30 2Z" fill="#d2501d" />
      <path d="M31 14C34 21 39 24 38 33C37 39 34 42 30 42C25 42 22 38 22 33C22 27 26 25 27 20C29 21 30 18 31 14Z" fill="#f59a35" />
      <path d="M30 26C32 30 34 32 33 36C33 39 32 40 30 40C28 40 26 38 27 35C27 32 29 31 30 26Z" fill="#ffe6a3" />
    </g>
    <path d="M25 33v5M35 33v5" stroke="#231003" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export default Traveller;
