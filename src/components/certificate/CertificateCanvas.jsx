import React, { useId } from 'react';
import { formatDisplayDate } from '../../utils/storage';

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== 'string') return `rgba(180, 130, 40, ${alpha})`;
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (clean.length !== 6) return `rgba(180, 130, 40, ${alpha})`;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function DefaultLogoEmblem({ accentColor, isDark }) {
  return (
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="29" stroke={accentColor} strokeWidth="2.5" fill={hexToRgba(accentColor, isDark ? 0.14 : 0.08)} />
      <circle cx="32" cy="32" r="23" stroke={accentColor} strokeWidth="1" strokeDasharray="3 3" />
      <path
        d="M22 25L15 32L22 39M42 25L49 32L42 39M35 21L29 43"
        stroke={accentColor}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SealBadge({ accentColor, label = 'VERIFIED', subLabel = 'EXCELLENCE', darkBg = false }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '104px',
        height: '104px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="104" height="104" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="55" cy="55" r="48" stroke={accentColor} strokeWidth="2" fill={hexToRgba(accentColor, darkBg ? 0.16 : 0.1)} />
        <circle cx="55" cy="55" r="41" stroke={accentColor} strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="55" cy="55" r="33" stroke={accentColor} strokeWidth="1" />
        <path
          d="M55 13L59 19L66 16L68 23L75 23L74 30L81 33L78 40L83 45L78 51L81 58L74 61L75 68L68 68L66 75L59 72L55 78L51 72L44 75L42 68L35 68L36 61L29 58L32 51L27 45L32 40L29 33L36 30L35 23L42 23L44 16L51 19L55 13Z"
          stroke={accentColor}
          strokeWidth="1.2"
          fill="none"
          opacity="0.45"
          transform="translate(0, 9.5)"
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: accentColor,
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '1.8px' }}>{label}</span>
        <span style={{ fontSize: '15px', fontWeight: 800, lineHeight: 1.1, margin: '2px 0' }}>★</span>
        <span style={{ fontSize: '8px', fontWeight: 600, letterSpacing: '1.2px', opacity: 0.85 }}>{subLabel}</span>
      </div>
    </div>
  );
}

function CornerFiligree({ color, position }) {
  const transforms = {
    'top-left': 'rotate(0deg)',
    'top-right': 'rotate(90deg)',
    'bottom-right': 'rotate(180deg)',
    'bottom-left': 'rotate(270deg)',
  };
  const posStyles = {
    'top-left': { top: '26px', left: '26px' },
    'top-right': { top: '26px', right: '26px' },
    'bottom-right': { bottom: '26px', right: '26px' },
    'bottom-left': { bottom: '26px', left: '26px' },
  };
  return (
    <svg
      width="74"
      height="74"
      viewBox="0 0 80 80"
      fill="none"
      style={{
        position: 'absolute',
        ...posStyles[position],
        transform: transforms[position],
        pointerEvents: 'none',
      }}
    >
      <path d="M4 68V16C4 9.37258 9.37258 4 16 4H68" stroke={color} strokeWidth="2.5" />
      <path d="M12 56V18C12 14.6863 14.6863 12 18 12H56" stroke={color} strokeWidth="1.2" />
      <circle cx="16" cy="16" r="4" fill={color} />
      <path d="M24 4L28 12L36 4" stroke={color} strokeWidth="1.2" />
      <path d="M4 24L12 28L4 36" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

function LogoBlock({ logoDataUrl, instituteName, accentColor, textColor, isDark, align = 'center' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: align === 'left' ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: align === 'left' ? '14px' : '8px',
      }}
    >
      {logoDataUrl ? (
        <img
          src={logoDataUrl}
          alt="Institute Logo"
          style={{
            height: '58px',
            maxWidth: '140px',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      ) : (
        <DefaultLogoEmblem accentColor={accentColor} isDark={isDark} />
      )}
      <div
        style={{
          fontFamily: "'Montserrat', 'Inter', sans-serif",
          fontSize: '15px',
          fontWeight: 700,
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color: textColor,
          textAlign: align === 'left' ? 'left' : 'center',
        }}
      >
        {instituteName || 'Mars Skill Hub Academy'}
      </div>
    </div>
  );
}

function SignatureBlock({ signatureDataUrl, authorizedPersonName, accentColor, textColor, label = 'Authorized Signatory' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: '220px',
      }}
    >
      <div
        style={{
          height: '52px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          marginBottom: '6px',
        }}
      >
        {signatureDataUrl ? (
          <img
            src={signatureDataUrl}
            alt="Authorized Signature"
            style={{
              maxHeight: '50px',
              maxWidth: '180px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        ) : (
          <span
            style={{
              fontFamily: "'Great Vibes', 'Playfair Display', cursive",
              fontSize: '30px',
              color: textColor,
              opacity: 0.85,
              lineHeight: 1,
            }}
          >
            {authorizedPersonName || 'Director'}
          </span>
        )}
      </div>
      <div
        style={{
          width: '210px',
          height: '1.5px',
          backgroundColor: accentColor,
          opacity: 0.7,
          marginBottom: '6px',
        }}
      />
      <div
        style={{
          fontSize: '13px',
          fontWeight: 700,
          color: textColor,
          letterSpacing: '0.4px',
        }}
      >
        {authorizedPersonName || 'Authorized Person'}
      </div>
      <div
        style={{
          fontSize: '11px',
          color: textColor,
          opacity: 0.68,
          textTransform: 'uppercase',
          letterSpacing: '1.2px',
          marginTop: '2px',
        }}
      >
        {label}
      </div>
    </div>
  );
}

/**
 * Renders the true 1123x794px (A4 Landscape @ 96dpi) certificate canvas.
 * Uses pure inline hex/rgba styles so html2canvas captures cleanly without oklch issues.
 */
export const CertificateCanvas = React.forwardRef(function CertificateCanvas({ data, styleConfig }, ref) {
  const techGridId = useId();
  const {
    templateId = 'classic-gold',
    backgroundColor = '#fffdf7',
    accentColor = '#b48228',
    textColor = '#1f2937',
    nameColor = '#7c5310',
    fontFamily = "'Playfair Display', Georgia, serif",
    nameFontFamily = "'Great Vibes', 'Playfair Display', cursive",
    studentNameSize = 52,
  } = styleConfig || {};

  const {
    studentName = 'Alex Rivera',
    certificateId = 'CERT-FSD-2026-84210',
    courseName = 'Full Stack Development',
    courseDuration = '6 Months',
    startDate = '',
    completionDate = '',
    grade = 'A+ (Distinction)',
    instituteName = 'Mars Skill Hub Academy',
    authorizedPersonName = 'Dr. Aarav Sharma',
    issueDate = '',
    logoDataUrl = '',
    signatureDataUrl = '',
  } = data || {};

  const isDarkCanvas =
    templateId === 'black-gold' ||
    templateId === 'programming-tech' ||
    ['#0b0f19', '#0a1224', '#111827'].includes((backgroundColor || '').toLowerCase());

  const mutedText = hexToRgba(textColor, 0.72);
  const subtleBorder = hexToRgba(accentColor, 0.28);

  const dateRangeText =
    startDate && completionDate
      ? `${formatDisplayDate(startDate)} — ${formatDisplayDate(completionDate)}`
      : completionDate
        ? `Completed on ${formatDisplayDate(completionDate)}`
        : 'Successfully Completed';

  // Common root style (exact A4 landscape pixel box)
  const rootStyle = {
    width: '1123px',
    height: '794px',
    backgroundColor,
    color: textColor,
    fontFamily,
    position: 'relative',
    overflow: 'hidden',
    boxSizing: 'border-box',
    userSelect: 'none',
  };

  // TEMPLATE 2: MODERN BLUE CERTIFICATE
  if (templateId === 'modern-blue') {
    return (
      <div ref={ref} style={rootStyle}>
        {/* Left geometric sapphire ribbon */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: '78px',
            background: `linear-gradient(180deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.78)} 100%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '78px',
            bottom: 0,
            width: '10px',
            backgroundColor: hexToRgba(accentColor, 0.22),
          }}
        />
        {/* Decorative top-right soft arcs */}
        <svg
          width="360"
          height="240"
          viewBox="0 0 360 240"
          style={{ position: 'absolute', top: 0, right: 0, pointerEvents: 'none' }}
        >
          <circle cx="320" cy="20" r="190" fill={hexToRgba(accentColor, 0.06)} />
          <circle cx="330" cy="10" r="130" fill={hexToRgba(accentColor, 0.08)} />
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            padding: '54px 72px 48px 132px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <LogoBlock
              logoDataUrl={logoDataUrl}
              instituteName={instituteName}
              accentColor={accentColor}
              textColor={textColor}
              isDark={isDarkCanvas}
              align="left"
            />
            <div
              style={{
                padding: '8px 18px',
                borderRadius: '9999px',
                border: `1.5px solid ${hexToRgba(accentColor, 0.35)}`,
                backgroundColor: hexToRgba(accentColor, 0.08),
                color: accentColor,
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1.4px',
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              ID: {certificateId}
            </div>
          </div>

          {/* Main Body */}
          <div style={{ marginTop: '10px' }}>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '4.5px',
                textTransform: 'uppercase',
                color: accentColor,
                marginBottom: '8px',
              }}
            >
              Certificate of Achievement
            </div>
            <div
              style={{
                width: '72px',
                height: '4px',
                backgroundColor: accentColor,
                borderRadius: '2px',
                marginBottom: '26px',
              }}
            />

            <div style={{ fontSize: '16px', color: mutedText, marginBottom: '10px' }}>
              This credential is proudly presented to
            </div>

            <div
              style={{
                fontFamily: nameFontFamily,
                fontSize: `${studentNameSize}px`,
                fontWeight: 800,
                color: nameColor,
                lineHeight: 1.15,
                marginBottom: '18px',
                letterSpacing: '-0.5px',
              }}
            >
              {studentName || 'Student Full Name'}
            </div>

            <div
              style={{
                fontSize: '17px',
                lineHeight: 1.65,
                color: textColor,
                maxWidth: '780px',
              }}
            >
              for successfully completing the intensive technical program in{' '}
              <strong style={{ color: accentColor, fontWeight: 700 }}>{courseName || 'Course Name'}</strong>{' '}
              ({courseDuration || 'Duration'}) with performance grade{' '}
              <strong style={{ color: accentColor, fontWeight: 700 }}>{grade || 'Pass'}</strong>.
            </div>

            {/* Metadata strip */}
            <div
              style={{
                display: 'flex',
                gap: '24px',
                marginTop: '30px',
                padding: '16px 24px',
                borderRadius: '12px',
                backgroundColor: hexToRgba(accentColor, isDarkCanvas ? 0.12 : 0.05),
                border: `1px solid ${hexToRgba(accentColor, 0.18)}`,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText }}>
                  Program Duration
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>{courseDuration || '—'}</div>
              </div>
              <div style={{ flex: 1.4 }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText }}>
                  Training Period
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>{dateRangeText}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText }}>
                  Grade Achieved
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px', color: accentColor }}>{grade || '—'}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText }}>
                  Issue Date
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
                  {formatDisplayDate(issueDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <SignatureBlock
              signatureDataUrl={signatureDataUrl}
              authorizedPersonName={authorizedPersonName}
              accentColor={accentColor}
              textColor={textColor}
            />
            <SealBadge accentColor={accentColor} label="CERTIFIED" subLabel="GRADUATE" darkBg={isDarkCanvas} />
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 3: PREMIUM BLACK & GOLD CERTIFICATE
  if (templateId === 'black-gold') {
    return (
      <div ref={ref} style={rootStyle}>
        {/* Subtle luxury radial spotlight */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 42%, ${hexToRgba(accentColor, 0.14)} 0%, transparent 65%)`,
            pointerEvents: 'none',
          }}
        />
        {/* Outer & Inner Gold Frames */}
        <div
          style={{
            position: 'absolute',
            inset: '20px',
            border: `2px solid ${accentColor}`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '30px',
            border: `1px solid ${hexToRgba(accentColor, 0.5)}`,
            pointerEvents: 'none',
          }}
        />
        <CornerFiligree color={accentColor} position="top-left" />
        <CornerFiligree color={accentColor} position="top-right" />
        <CornerFiligree color={accentColor} position="bottom-right" />
        <CornerFiligree color={accentColor} position="bottom-left" />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            padding: '54px 86px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          <LogoBlock
            logoDataUrl={logoDataUrl}
            instituteName={instituteName}
            accentColor={accentColor}
            textColor={textColor}
            isDark={true}
          />

          <div style={{ width: '100%', maxWidth: '840px' }}>
            <div
              style={{
                fontSize: '36px',
                fontWeight: 700,
                letterSpacing: '6px',
                textTransform: 'uppercase',
                color: accentColor,
                marginBottom: '6px',
              }}
            >
              Certificate of Excellence
            </div>
            <div
              style={{
                fontSize: '12px',
                letterSpacing: '4px',
                textTransform: 'uppercase',
                color: mutedText,
                marginBottom: '24px',
              }}
            >
              Proudly Conferred Upon
            </div>

            <div
              style={{
                fontFamily: nameFontFamily,
                fontSize: `${studentNameSize}px`,
                fontWeight: 700,
                color: nameColor,
                lineHeight: 1.15,
                marginBottom: '12px',
              }}
            >
              {studentName || 'Student Full Name'}
            </div>

            <div
              style={{
                width: '320px',
                height: '1px',
                margin: '0 auto 20px',
                background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
              }}
            />

            <div style={{ fontSize: '16px', lineHeight: 1.7, color: textColor }}>
              In recognition of exceptional dedication and successful completion of the{' '}
              <strong style={{ color: accentColor }}>{courseName || 'Course Name'}</strong> curriculum ({courseDuration || '—'}),
              completed {dateRangeText} with grade <strong style={{ color: accentColor }}>{grade || '—'}</strong>.
            </div>
          </div>

          {/* Footer row */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              padding: '0 18px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ textAlign: 'left', minWidth: '220px' }}>
              <div style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: mutedText }}>
                Certificate ID
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: accentColor, fontFamily: "'JetBrains Mono', monospace", marginTop: '3px' }}>
                {certificateId}
              </div>
              <div style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: mutedText, marginTop: '12px' }}>
                Date of Issue
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '3px' }}>
                {formatDisplayDate(issueDate)}
              </div>
            </div>

            <SealBadge accentColor={accentColor} label="HONORS" subLabel="AWARDED" darkBg={true} />

            <SignatureBlock
              signatureDataUrl={signatureDataUrl}
              authorizedPersonName={authorizedPersonName}
              accentColor={accentColor}
              textColor={textColor}
            />
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 4: MINIMAL WHITE CERTIFICATE
  if (templateId === 'minimal-white') {
    return (
      <div ref={ref} style={rootStyle}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '12px',
            backgroundColor: accentColor,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '36px',
            border: `1px solid ${hexToRgba(accentColor, 0.16)}`,
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            padding: '72px 86px 64px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          {/* Top bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <LogoBlock
              logoDataUrl={logoDataUrl}
              instituteName={instituteName}
              accentColor={accentColor}
              textColor={textColor}
              isDark={isDarkCanvas}
              align="left"
            />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: mutedText }}>
                Credential Verification
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginTop: '3px' }}>
                {certificateId}
              </div>
            </div>
          </div>

          {/* Center statement */}
          <div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '4px',
                textTransform: 'uppercase',
                color: mutedText,
                marginBottom: '14px',
              }}
            >
              Certificate of Completion
            </div>

            <div
              style={{
                fontFamily: nameFontFamily,
                fontSize: `${studentNameSize}px`,
                fontWeight: 800,
                color: nameColor,
                lineHeight: 1.12,
                marginBottom: '18px',
                letterSpacing: '-1px',
              }}
            >
              {studentName || 'Student Full Name'}
            </div>

            <div style={{ fontSize: '18px', color: mutedText, lineHeight: 1.6, maxWidth: '760px' }}>
              Has fulfilled all coursework and practical assessment requirements for{' '}
              <span style={{ color: accentColor, fontWeight: 700 }}>{courseName || 'Course Name'}</span>.
            </div>
          </div>

          {/* Bottom Grid */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              borderTop: `1px solid ${hexToRgba(accentColor, 0.16)}`,
              paddingTop: '24px',
            }}
          >
            <div style={{ display: 'flex', gap: '40px' }}>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', color: mutedText }}>
                  Duration
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{courseDuration || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', color: mutedText }}>
                  Period
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{dateRangeText}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', color: mutedText }}>
                  Performance
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{grade || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', color: mutedText }}>
                  Issued
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{formatDisplayDate(issueDate)}</div>
              </div>
            </div>

            <SignatureBlock
              signatureDataUrl={signatureDataUrl}
              authorizedPersonName={authorizedPersonName}
              accentColor={accentColor}
              textColor={textColor}
            />
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 5: PROGRAMMING & TECHNOLOGY CERTIFICATE
  if (templateId === 'programming-tech') {
    return (
      <div ref={ref} style={rootStyle}>
        {/* Tech Grid Overlay */}
        <svg width="1123" height="794" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.14 }}>
          <defs>
            <pattern id={techGridId} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke={accentColor} strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="1123" height="794" fill={`url(#${techGridId})`} />
        </svg>

        {/* Glowing accent border */}
        <div
          style={{
            position: 'absolute',
            inset: '24px',
            borderRadius: '16px',
            border: `1.5px solid ${hexToRgba(accentColor, 0.45)}`,
            boxShadow: `inset 0 0 40px ${hexToRgba(accentColor, 0.08)}`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '24px',
            left: '80px',
            width: '180px',
            height: '4px',
            backgroundColor: accentColor,
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            padding: '54px 72px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <LogoBlock
              logoDataUrl={logoDataUrl}
              instituteName={instituteName}
              accentColor={accentColor}
              textColor={textColor}
              isDark={true}
              align="left"
            />
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: hexToRgba(accentColor, 0.12),
                border: `1px solid ${hexToRgba(accentColor, 0.35)}`,
                color: accentColor,
              }}
            >
              {'<cert_id="'}{certificateId}{'" />'}
            </div>
          </div>

          {/* Center */}
          <div>
            <div
              style={{
                display: 'inline-block',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '2.5px',
                textTransform: 'uppercase',
                color: accentColor,
                marginBottom: '12px',
              }}
            >
              // CERTIFICATE OF TECHNICAL MASTERY
            </div>

            <div style={{ fontSize: '15px', color: mutedText, marginBottom: '10px' }}>
              This verifies that developer &amp; scholar
            </div>

            <div
              style={{
                fontFamily: nameFontFamily,
                fontSize: `${studentNameSize}px`,
                fontWeight: 800,
                color: nameColor,
                lineHeight: 1.15,
                marginBottom: '18px',
              }}
            >
              {studentName || 'Student Full Name'}
            </div>

            <div style={{ fontSize: '17px', lineHeight: 1.65, maxWidth: '820px', color: textColor }}>
              has engineered projects, passed technical evaluations, and completed the{' '}
              <strong style={{ color: accentColor }}>{courseName || 'Course Name'}</strong> track.
            </div>

            {/* Tech Spec Cards */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '28px' }}>
              {[
                { k: 'DURATION', v: courseDuration || '—' },
                { k: 'SCHEDULE', v: dateRangeText },
                { k: 'EVALUATION', v: grade || '—' },
                { k: 'ISSUED_ON', v: formatDisplayDate(issueDate) },
              ].map((item) => (
                <div
                  key={item.k}
                  style={{
                    flex: 1,
                    padding: '14px 16px',
                    borderRadius: '10px',
                    backgroundColor: hexToRgba(accentColor, 0.08),
                    border: `1px solid ${hexToRgba(accentColor, 0.22)}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '10px',
                      color: accentColor,
                      letterSpacing: '1.2px',
                    }}
                  >
                    {item.k}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '5px', color: textColor }}>
                    {item.v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <SealBadge accentColor={accentColor} label="TECH" subLabel="VERIFIED" darkBg={true} />
            <SignatureBlock
              signatureDataUrl={signatureDataUrl}
              authorizedPersonName={authorizedPersonName}
              accentColor={accentColor}
              textColor={textColor}
              label="Lead Technical Director"
            />
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 6: ELEGANT BORDER CERTIFICATE
  if (templateId === 'elegant-border') {
    return (
      <div ref={ref} style={rootStyle}>
        {/* Multi-layer ornamental border */}
        <div
          style={{
            position: 'absolute',
            inset: '18px',
            border: `4px solid ${accentColor}`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '27px',
            border: `1.5px dashed ${hexToRgba(accentColor, 0.65)}`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '34px',
            border: `1px solid ${hexToRgba(accentColor, 0.35)}`,
            pointerEvents: 'none',
          }}
        />
        <CornerFiligree color={accentColor} position="top-left" />
        <CornerFiligree color={accentColor} position="top-right" />
        <CornerFiligree color={accentColor} position="bottom-right" />
        <CornerFiligree color={accentColor} position="bottom-left" />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            padding: '54px 86px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          <LogoBlock
            logoDataUrl={logoDataUrl}
            instituteName={instituteName}
            accentColor={accentColor}
            textColor={textColor}
            isDark={isDarkCanvas}
          />

          <div style={{ maxWidth: '820px' }}>
            <div
              style={{
                fontSize: '38px',
                fontWeight: 700,
                color: accentColor,
                letterSpacing: '2px',
                marginBottom: '6px',
              }}
            >
              Diploma of Completion
            </div>
            <div
              style={{
                fontSize: '14px',
                fontStyle: 'italic',
                color: mutedText,
                marginBottom: '22px',
              }}
            >
              This academic honor is hereby awarded to
            </div>

            <div
              style={{
                fontFamily: nameFontFamily,
                fontSize: `${studentNameSize}px`,
                fontWeight: 700,
                color: nameColor,
                lineHeight: 1.15,
                marginBottom: '12px',
              }}
            >
              {studentName || 'Student Full Name'}
            </div>

            <div
              style={{
                width: '280px',
                height: '2px',
                margin: '0 auto 18px',
                backgroundColor: hexToRgba(accentColor, 0.4),
              }}
            />

            <div style={{ fontSize: '17px', lineHeight: 1.65 }}>
              for demonstrating mastery in <strong style={{ color: accentColor }}>{courseName || 'Course Name'}</strong>{' '}
              over a period of <strong>{courseDuration || '—'}</strong> ({dateRangeText}), earning a grade of{' '}
              <strong style={{ color: accentColor }}>{grade || '—'}</strong>.
            </div>
          </div>

          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              padding: '0 20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ textAlign: 'left', minWidth: '210px' }}>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.3px', color: mutedText }}>
                Certificate No.
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: accentColor, marginTop: '2px' }}>
                {certificateId}
              </div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.3px', color: mutedText, marginTop: '10px' }}>
                Issued Date
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '2px' }}>
                {formatDisplayDate(issueDate)}
              </div>
            </div>

            <SealBadge accentColor={accentColor} label="ACADEMY" subLabel="SEAL" darkBg={isDarkCanvas} />

            <SignatureBlock
              signatureDataUrl={signatureDataUrl}
              authorizedPersonName={authorizedPersonName}
              accentColor={accentColor}
              textColor={textColor}
            />
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 1 (DEFAULT): CLASSIC GOLD CERTIFICATE
  return (
    <div ref={ref} style={rootStyle}>
      {/* Double Classic Gold Borders */}
      <div
        style={{
          position: 'absolute',
          inset: '20px',
          border: `3px solid ${accentColor}`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '29px',
          border: `1px solid ${hexToRgba(accentColor, 0.7)}`,
          pointerEvents: 'none',
        }}
      />
      <CornerFiligree color={accentColor} position="top-left" />
      <CornerFiligree color={accentColor} position="top-right" />
      <CornerFiligree color={accentColor} position="bottom-right" />
      <CornerFiligree color={accentColor} position="bottom-left" />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: '54px 86px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        <LogoBlock
          logoDataUrl={logoDataUrl}
          instituteName={instituteName}
          accentColor={accentColor}
          textColor={textColor}
          isDark={isDarkCanvas}
        />

        <div style={{ width: '100%', maxWidth: '830px' }}>
          <div
            style={{
              fontSize: '40px',
              fontWeight: 700,
              letterSpacing: '4px',
              textTransform: 'uppercase',
              color: accentColor,
              lineHeight: 1.15,
            }}
          >
            Certificate of Completion
          </div>
          <div
            style={{
              fontSize: '14px',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: mutedText,
              marginTop: '8px',
              marginBottom: '22px',
            }}
          >
            This is to certify that
          </div>

          <div
            style={{
              fontFamily: nameFontFamily,
              fontSize: `${studentNameSize}px`,
              fontWeight: 700,
              color: nameColor,
              lineHeight: 1.15,
              marginBottom: '10px',
            }}
          >
            {studentName || 'Student Full Name'}
          </div>

          <div
            style={{
              width: '340px',
              height: '1.5px',
              backgroundColor: subtleBorder,
              margin: '0 auto 20px',
            }}
          />

          <div style={{ fontSize: '16px', lineHeight: 1.7, color: textColor }}>
            has successfully completed the professional course in{' '}
            <strong style={{ color: accentColor, fontSize: '18px' }}>{courseName || 'Course Name'}</strong>{' '}
            with duration of <strong>{courseDuration || '—'}</strong> ({dateRangeText}) and achieved{' '}
            <strong style={{ color: accentColor }}>{grade || '—'}</strong>.
          </div>
        </div>

        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            padding: '0 22px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ textAlign: 'left', minWidth: '220px' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText }}>
              Certificate ID
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: accentColor, fontFamily: "'JetBrains Mono', monospace", marginTop: '3px' }}>
              {certificateId}
            </div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.4px', color: mutedText, marginTop: '10px' }}>
              Issue Date
            </div>
            <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '3px' }}>
              {formatDisplayDate(issueDate)}
            </div>
          </div>

          <SealBadge accentColor={accentColor} label="GOLD" subLabel="CERTIFIED" darkBg={isDarkCanvas} />

          <SignatureBlock
            signatureDataUrl={signatureDataUrl}
            authorizedPersonName={authorizedPersonName}
            accentColor={accentColor}
            textColor={textColor}
          />
        </div>
      </div>
    </div>
  );
});
