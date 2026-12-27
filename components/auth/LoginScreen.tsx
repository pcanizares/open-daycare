import Link from "next/link";

function SunIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function LoginScreen() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FBF4EC] lg:grid-cols-[1.05fr_1fr]">
      <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#F6A98E_0%,#F2937A_45%,#EC7E62_100%)] px-8 py-10 text-white sm:px-10 sm:py-12 lg:min-h-0 lg:px-[60px] lg:py-[56px]">
        <div className="pointer-events-none absolute -right-[120px] -top-[140px] h-[420px] w-[420px] rounded-full bg-[rgba(255,255,255,0.12)]" />
        <div className="pointer-events-none absolute -bottom-[110px] -left-[80px] h-[300px] w-[300px] rounded-full bg-[rgba(255,255,255,0.10)]" />

        <div className="relative flex items-center gap-[13px]">
          <div className="flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-[rgba(255,255,255,0.22)]">
            <SunIcon />
          </div>
          <span className="font-[family-name:var(--font-fredoka)] text-[21px] font-semibold tracking-[0.5px]">
            OpenDayCare
          </span>
        </div>

        <div className="relative my-10 lg:my-0">
          <h1 className="m-0 mb-[18px] font-[family-name:var(--font-fredoka)] text-[34px] font-semibold leading-[1.12] sm:text-[42px]">
            El día de cada niño,
            <br />
            compartido con su familia.
          </h1>
          <p className="m-0 max-w-[430px] text-[16px] leading-[1.6] text-[rgba(255,255,255,0.92)] sm:text-[17px]">
            Publicá momentos, gestioná las salas y mantené a las familias cerca,
            desde un solo lugar.
          </p>
        </div>

        <div className="relative text-[14px] text-[rgba(255,255,255,0.9)]">
          🌿 Guardería Sala Soles
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-10 lg:py-10">
        <div className="w-full max-w-[392px]">
          <h2 className="m-0 mb-[6px] font-[family-name:var(--font-fredoka)] text-[30px] font-semibold text-[#3F362E]">
            Iniciar sesión
          </h2>
          <p className="m-0 mb-7 text-[15px] text-[#94887B]">
            Ingresá para ver el día de hoy.
          </p>

          <label
            htmlFor="login-email"
            className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
          >
            EMAIL
          </label>
          <input
            id="login-email"
            type="email"
            defaultValue="caro@opendaycare.com"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E] outline-none"
          />

          <label
            htmlFor="login-password"
            className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
          >
            CONTRASEÑA
          </label>
          <input
            id="login-password"
            type="password"
            placeholder="••••••••"
            className="mb-[10px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
          />

          <div className="mb-5 text-right">
            <Link
              href="/forgot-password"
              className="text-[13.5px] font-bold text-[#C5503A]"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <Link
            href="/"
            className="block w-full rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-4 py-[15px] text-center text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
          >
            Iniciar sesión
          </Link>

          <p className="mt-6 mb-0 text-center text-[14.5px] text-[#94887B]">
            ¿Te invitó la guardería?{" "}
            <Link href="/activate-account" className="font-extrabold text-[#C5503A]">
              Activá tu cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
