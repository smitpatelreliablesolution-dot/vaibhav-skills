import { NextResponse } from "next/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Reject bot honeypot fills or impossible sub-second automated posts silently
    const honeypot = String(formData.get("website_url") || "").trim();
    const rawElapsed = formData.get("formElapsedMs");
    const elapsedMs = rawElapsed !== null ? Number(rawElapsed) : NaN;
    if (honeypot || (Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 1200)) {
      return NextResponse.json({
        success: true,
        referenceId: "VS-FILTERED",
      });
    }

    const additionalRequirements = String(formData.get("additionalRequirements") || "");
    const colourDesign = String(formData.get("colourDesign") || "");
    const linkMatches = (`${additionalRequirements} ${colourDesign}`).match(/https?:\/\//gi);
    if (linkMatches && linkMatches.length > 3) {
      return NextResponse.json(
        { success: false, error: "Too many external links in enquiry message." },
        { status: 400 }
      );
    }

    const companyName = String(formData.get("companyName") || "").trim();
    const contactPerson = String(formData.get("contactPerson") || "").trim();
    const country = String(formData.get("country") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const fabricQuality = String(formData.get("fabricQuality") || "").trim();
    const quantity = String(formData.get("quantity") || "").trim();
    const privacyConsent = String(formData.get("privacyConsent") || "") === "true";

    if (
      !companyName ||
      !contactPerson ||
      !country ||
      !EMAIL_REGEX.test(email) ||
      !fabricQuality ||
      !quantity ||
      !privacyConsent
    ) {
      return NextResponse.json(
        { success: false, error: "Required fields or consent missing/invalid." },
        { status: 400 }
      );
    }

    const attachment = formData.get("attachment");
    if (attachment instanceof File && attachment.size > 0) {
      const lower = attachment.name.toLowerCase();
      const extOk = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      const mimeOk = !attachment.type || ALLOWED_MIME_TYPES.has(attachment.type);
      if (!extOk || !mimeOk || attachment.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { success: false, error: "Invalid attachment type or file exceeds 5MB limit." },
          { status: 400 }
        );
      }
    }

    // Forward to decoupled Backend API repository when configured
    const backendUrl = (
      process.env.BACKEND_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      ""
    ).replace(/\/+$/, "");
    if (backendUrl) {
      const forwardRes = await fetch(`${backendUrl}/api/v1/enquiries`, {
        method: "POST",
        body: formData,
      });
      const forwardData = await forwardRes.json();
      return NextResponse.json(forwardData, { status: forwardRes.status });
    }

    // Phase 1 standalone design preview response
    const referenceId = `VS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    return NextResponse.json({
      success: true,
      referenceId,
      routedTo: ["sales@vaibhavsilks.com", "vaibhav@vaibhavsilks.com"],
      confirmationSender: "info@vaibhavsilks.com",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to process enquiry request." },
      { status: 500 }
    );
  }
}
