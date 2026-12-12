import { useState } from "react";
import { Head, useForm } from "@inertiajs/react";

const inputClass =
    "w-full rounded-xl border-2 border-garis bg-kertas text-kopi px-4 py-3 text-base";

function EyeIcon({ off }) {
    return (
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {off && <path d="M4 4l16 16" />}
        </svg>
    );
}

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });
    const [showPassword, setShowPassword] = useState(false);

    const message = errors.email || errors.password;

    const submit = (e) => {
        e.preventDefault();
        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    return (
        <div className="staff-page flex items-center justify-center px-4 py-10">
            <Head title="Masuk" />

            <main className="w-full max-w-sm">
                <form
                    onSubmit={submit}
                    className="bg-susu rounded-3xl shadow-card p-6 space-y-4"
                >
                    <header>
                        <span className="inline-block rounded-md bg-kopi text-susu font-display font-bold text-sm px-3 py-1.5">
                            Staf
                        </span>
                        <h1 className="font-display text-4xl font-bold leading-tight mt-3">
                            Warkop DPRD
                        </h1>
                    </header>

                    {status && <p className="text-sm font-semibold text-jingga">{status}</p>}

                    {message && (
                        <div
                            id="login-error"
                            role="alert"
                            className="rounded-xl bg-kertas border-l-4 border-jingga px-4 py-3 text-sm font-semibold"
                        >
                            {message}
                        </div>
                    )}

                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold mb-1">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            autoComplete="username"
                            autoFocus
                            required
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={message ? "login-error" : undefined}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-semibold mb-1">
                            Kata sandi
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={data.password}
                                onChange={(e) => setData("password", e.target.value)}
                                autoComplete="current-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                className={`${inputClass} pr-12`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={
                                    showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                                }
                                aria-pressed={showPassword}
                                className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gula"
                            >
                                <EyeIcon off={showPassword} />
                            </button>
                        </div>
                    </div>

                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData("remember", e.target.checked)}
                            className="w-5 h-5 rounded text-jingga"
                        />
                        <span className="text-sm">Ingat saya di perangkat ini</span>
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-jingga w-full rounded-xl py-3 font-semibold"
                    >
                        {processing ? "Masuk..." : "Masuk"}
                    </button>
                </form>

                <p className="text-sm text-gula mt-4 px-2">
                    Lupa kata sandi? Hubungi admin.
                </p>
                <p className="text-sm text-gula mt-1 px-2">
                    Pelanggan? Pesan lewat kode QR di meja, tidak perlu masuk.
                </p>
            </main>
        </div>
    );
}
