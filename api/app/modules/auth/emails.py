"""Transactional email content. Plain words, no tracking pixels, one obvious link."""

from html import escape


def password_reset(link: str, minutes: int) -> tuple[str, str, str]:
    subject = "Reset your ChakraView password"
    text = (
        "Someone (hopefully you) asked to reset the password for your ChakraView account.\n\n"
        f"Choose a new password here (the link works once and expires in {minutes} minutes):\n{link}\n\n"
        "If you didn't ask for this, you can ignore this email. Your password won't change.\n\n"
        "ChakraView will never ask you for your password, OTP or PIN by email, phone or message.\n"
    )
    safe = escape(link, quote=True)
    html = f"""<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#1c1917;line-height:1.6;max-width:560px;margin:0 auto;padding:24px">
<h1 style="font-size:20px;margin:0 0 16px">Reset your ChakraView password</h1>
<p>Someone (hopefully you) asked to reset the password for your ChakraView account.</p>
<p><a href="{safe}" style="display:inline-block;background:#7a1e1e;color:#fffdf9;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
<p style="font-size:14px;color:#44403c">This link works once and expires in {minutes} minutes. If the button doesn't work, copy this address into your browser:<br><span style="word-break:break-all">{safe}</span></p>
<p style="font-size:14px;color:#44403c">If you didn't ask for this, ignore this email. Your password won't change.</p>
<p style="font-size:14px;color:#44403c">ChakraView will never ask you for your password, OTP or PIN by email, phone or message.</p>
</body></html>"""
    return subject, text, html


def email_verification(link: str, hours: int) -> tuple[str, str, str]:
    subject = "Confirm your email for ChakraView"
    text = (
        "Welcome to ChakraView. Please confirm this is your email address:\n"
        f"{link}\n\n"
        f"The link works once and expires in {hours} hours. If you didn't create an account, "
        "ignore this email.\n\n"
        "ChakraView will never ask you for your password, OTP or PIN by email, phone or message.\n"
    )
    safe = escape(link, quote=True)
    html = f"""<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#17212d;line-height:1.6;max-width:560px;margin:0 auto;padding:24px">
<h1 style="font-size:20px;margin:0 0 16px">Confirm your email</h1>
<p>Welcome to ChakraView. Please confirm this is your email address.</p>
<p><a href="{safe}" style="display:inline-block;background:#1f6fa6;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Confirm my email</a></p>
<p style="font-size:14px;color:#334155">This link works once and expires in {hours} hours. If the button doesn't work, copy this address into your browser:<br><span style="word-break:break-all">{safe}</span></p>
<p style="font-size:14px;color:#334155">If you didn't create an account, ignore this email.</p>
<p style="font-size:14px;color:#334155">ChakraView will never ask you for your password, OTP or PIN by email, phone or message.</p>
</body></html>"""
    return subject, text, html
