"use client";

type GlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

// Shown when the whole site can't load, so it can't use the usual layout
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          background: "#f4e6d8",
          color: "#6b3e2e",
          fontFamily: "sans-serif",
          padding: "20vh 16px",
          textAlign: "center",
        }}
      >
        <h1>ضَمّة راجعة بعد شوي</h1>
        <p>صار في مشكلة صغيرة، جربي كمان مرة بعد دقيقة.</p>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            background: "#c81e2b",
            border: 0,
            borderRadius: 6,
            color: "#ffffff",
            cursor: "pointer",
            font: "inherit",
            marginTop: 24,
            padding: "12px 32px",
          }}
        >
          جربي مرة ثانية
        </button>
      </body>
    </html>
  );
}
