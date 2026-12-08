export function ConsultMatchingMark() {
  return (
    <div className="relative flex size-28 items-center justify-center" aria-hidden>
      <span className="consult-radar absolute inset-0 rounded-full border-2 border-[#e7d4ce]" />
      <span className="consult-radar consult-radar-late absolute inset-0 rounded-full border-2 border-[#d4b8b1]" />
      <span className="relative flex size-[76px] items-center justify-center rounded-full bg-[#fffdfa] shadow-[0_10px_24px_rgba(119,86,94,0.14)]">
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
          <path
            d="M21 33.5s-9.6-6-13-10.7C5.4 19.2 5.8 14.4 9.2 12.5c2.7-1.5 5.6-.8 7.5 1.5L21 19.2l4.3-5.2c1.9-2.3 4.8-3 7.5-1.5 3.4 1.9 3.8 6.7 1.2 10.3-3.4 4.7-13 10.7-13 10.7Z"
            fill="#77565e"
          />
          <circle cx="30.5" cy="11.5" r="6.2" fill="#fffdfa" stroke="#77565e" strokeWidth="1.7" />
          <path d="M34 15.1 37.2 18.4" stroke="#77565e" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

export function ConsultMatchFailedMark() {
  return (
    <div className="flex size-28 items-center justify-center rounded-full bg-[#f6e7e3]" aria-hidden>
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="24" cy="20" r="8" stroke="#77565e" strokeWidth="2.6" />
        <path
          d="M8 48c1.4-8.2 7.4-12.8 16-12.8S38.6 39.8 40 48"
          stroke="#77565e"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="46" cy="42" r="12" fill="#fffdfa" stroke="#b14040" strokeWidth="2.4" />
        <path
          d="M41.4 37.4 50.6 46.6M50.6 37.4 41.4 46.6"
          stroke="#b14040"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
