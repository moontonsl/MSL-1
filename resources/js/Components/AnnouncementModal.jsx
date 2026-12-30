import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const STORAGE_KEY = "msl_announcement_dismissed_v1";

export default function AnnouncementModal({ enabled = true }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (enabled && !sessionStorage.getItem(STORAGE_KEY)) {
            setVisible(true);
        }
    }, [enabled]);

    const handleClose = () => {
        sessionStorage.setItem(STORAGE_KEY, "1");
        setVisible(false);
    };

    if (!visible) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/80">
            <div className="flex min-h-full items-center justify-center px-4 py-20">
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="announcement-title"
                    className="relative w-full max-w-[300px] md:max-w-[640px] rounded-xl border-2 border-[#FBBF24]/20 bg-[#121212] p-5 md:p-[34px] text-center text-white shadow-[0_0_60px_rgba(251,191,36,0.2)]"
                    style={{ fontFamily: "Figtree, sans-serif" }}
                >
                    <img
                        src="/images/Modal/Group 20.png"
                        alt=""
                        className="absolute -left-[38px] -top-[46px] w-[90px] md:-left-[73px] md:-top-[78px] md:w-[160px] max-w-none pointer-events-none select-none"
                    />

                    <img
                        src="/images/Modal/image 16.png"
                        alt=""
                        className="mx-auto h-[150px] w-[150px] md:h-[164px] md:w-[164px] object-contain"
                    />

                    <h2
                        id="announcement-title"
                        className="mx-auto mt-4 max-w-[200px] text-lg font-bold leading-8 md:mt-9 md:max-w-none md:text-[22px]"
                    >
                        Website Upgrade in Progress!
                    </h2>

                    <p className="mt-7 text-base leading-[26px] md:mt-6 md:text-[17px] md:leading-[27px]">
                        Starting December 20, 2026, new account registration is paused
                        until January 3, 2027 to ensure no data is missed while we
                        migrate to our new website.
                    </p>

                    <p className="mt-[26px] text-base leading-[26px] md:text-[17px] md:leading-[27px]">
                        Existing MSL accounts can continue accessing other features of
                        the website as usual. Thank you!
                    </p>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="mt-5 h-[52px] w-full rounded-xl bg-[#FBBF24] text-lg font-semibold text-black transition-colors hover:bg-[#EAB308] md:mt-10 md:h-[46px] md:text-base"
                    >
                        Got It!
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
