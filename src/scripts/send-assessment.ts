const ENDPOINT = 'https://api.web3forms.com/submit';

export interface Assessment {
  website: string;
  issues: string[];
  email: string;
  audit: boolean;
  message: string;
}

export async function sendAssessment(
  accessKey: string,
  { website, issues, email, audit, message }: Assessment,
) {
  if (!accessKey) return false;
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: 'Self-assessment form',
        from_name: 'Galvanite.io website',
        replyto: email,
        Website: website,
        'Checked boxes': issues.map((issue) => `- ${issue}`).join('\n'),
        'Anything else': message || undefined,
        'Work email': email,
        'Free technical audit': audit ? 'Yes' : 'No',
      }),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    return response.ok && result.success === true;
  } catch {
    return false;
  }
}
