import type { CustomerMood, CustomerProfile } from '../types'

interface Props {
  profile: CustomerProfile
  mood: CustomerMood
}

/** Hair drawn behind the head — the long, flowing part. */
function BackHair({ profile }: { profile: CustomerProfile }) {
  const { hair, hairStyle } = profile

  switch (hairStyle) {
    case 'long':
      return <path d="M18 44c0-18 8-28 24-28s24 10 24 28v34c0 5-6 7-10 4V44H28v38c-4 3-10 1-10-4z" fill={hair} />
    case 'twintails':
      return (
        <>
          <ellipse cx="15" cy="56" rx="9" ry="17" fill={hair} />
          <ellipse cx="69" cy="56" rx="9" ry="17" fill={hair} />
        </>
      )
    case 'ponytail':
      return <path d="M62 32c12 2 16 14 13 28-2 10-8 14-12 12 5-14 4-28-1-40z" fill={hair} />
    case 'curly':
      return (
        <>
          <circle cx="20" cy="42" r="12" fill={hair} />
          <circle cx="64" cy="42" r="12" fill={hair} />
          <circle cx="26" cy="58" r="10" fill={hair} />
          <circle cx="58" cy="58" r="10" fill={hair} />
        </>
      )
    default:
      return null
  }
}

/** Hair drawn over the forehead — the fringe and crown. */
function FrontHair({ profile }: { profile: CustomerProfile }) {
  const { hair, hairStyle } = profile

  const crown = <path d="M20 40c0-15 10-24 22-24s22 9 22 24c0 3-2 5-4 3-4-9-10-13-18-13s-14 4-18 13c-2 2-4 0-4-3z" fill={hair} />

  switch (hairStyle) {
    case 'bun':
      return (
        <>
          <circle cx="42" cy="12" r="10" fill={hair} />
          {crown}
        </>
      )
    case 'bob':
      return (
        <>
          <path d="M18 42c0-16 10-26 24-26s24 10 24 26v14c0 3-5 4-7 1V44H25v13c-2 3-7 2-7-1z" fill={hair} />
        </>
      )
    case 'short':
      return <path d="M20 42c0-16 10-25 22-25s22 9 22 25c0 3-3 4-5 2-3-8-9-12-17-12s-14 4-17 12c-2 2-5 1-5-2z" fill={hair} />
    default:
      return crown
  }
}

function Mouth({ mood }: { mood: CustomerMood }) {
  switch (mood) {
    case 'happy':
      return <path d="M35 56c2 6 12 6 14 0z" fill="#b5546a" />
    case 'sad':
      return <path d="M36 60c3-4 9-4 12 0" stroke="#b5546a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    case 'worried':
      return <ellipse cx="42" cy="58" rx="4" ry="3.4" fill="#b5546a" />
    default:
      return <path d="M37 55c2 3.5 8 3.5 10 0" stroke="#b5546a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  }
}

function Eyes({ mood }: { mood: CustomerMood }) {
  if (mood === 'happy') {
    return (
      <>
        <path d="M28 45c2-3 6-3 8 0" stroke="#3b2b2f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M48 45c2-3 6-3 8 0" stroke="#3b2b2f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </>
    )
  }

  return (
    <>
      <ellipse className="face__eye" cx="32" cy="46" rx="3.1" ry="3.8" fill="#3b2b2f" />
      <ellipse className="face__eye" cx="52" cy="46" rx="3.1" ry="3.8" fill="#3b2b2f" />
      <circle cx="33.2" cy="44.6" r="1.1" fill="#fff" />
      <circle cx="53.2" cy="44.6" r="1.1" fill="#fff" />
      {mood === 'worried' && (
        <>
          <path d="M27 38l9 3" stroke="#3b2b2f" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 38l-9 3" stroke="#3b2b2f" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

/** A cute little shopper, built from plain SVG shapes. */
export function CustomerAvatar({ profile, mood }: Props) {
  return (
    <svg className="avatar" viewBox="0 0 84 104" role="img" aria-label={profile.name}>
      {/* shoulders */}
      <path d="M10 104c2-16 14-24 32-24s30 8 32 24z" fill={profile.shirt} />
      <path d="M32 78h20v8a10 10 0 0 1-20 0z" fill={profile.skin} />

      <BackHair profile={profile} />

      {/* head */}
      <ellipse cx="42" cy="46" rx="23" ry="25" fill={profile.skin} />
      {/* ears */}
      <circle cx="19" cy="48" r="4" fill={profile.skin} />
      <circle cx="65" cy="48" r="4" fill={profile.skin} />

      <FrontHair profile={profile} />

      <ellipse cx="26" cy="53" rx="4.5" ry="3" fill="#ec8fae" opacity="0.5" />
      <ellipse cx="58" cy="53" rx="4.5" ry="3" fill="#ec8fae" opacity="0.5" />

      <Eyes mood={mood} />
      <Mouth mood={mood} />
    </svg>
  )
}
