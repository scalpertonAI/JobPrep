import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateInterviewQuestions(
  company: string,
  jobTitle: string,
  jobDescription: string,
  resume?: string
): Promise<any> {
  const prompt = `You are an expert interview coach. Generate 10 common interview questions for the following position:

Company: ${company}
Job Title: ${jobTitle}
Job Description: ${jobDescription}
${resume ? `\nCandidate's Resume: ${resume}` : ''}

Return a JSON array of questions with this structure:
[
  {
    "question": "Question text",
    "category": "technical|behavioral|situational",
    "difficulty": "easy|medium|hard",
    "suggestedAnswer": "Brief guidance on how to answer"
  }
]

Focus on questions that are specific to this role and company. Mix technical and behavioral questions.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  return JSON.parse(content || '{}');
}

export async function generateInterviewTips(
  company: string,
  jobTitle: string,
  jobDescription: string,
  resume?: string
): Promise<any> {
  const prompt = `You are an expert career coach. Provide personalized interview preparation tips for:

Company: ${company}
Job Title: ${jobTitle}
Job Description: ${jobDescription}
${resume ? `\nCandidate's Resume: ${resume}` : ''}

Return a JSON object with this structure:
{
  "companyResearch": ["tip 1", "tip 2", "tip 3"],
  "technicalPreparation": ["tip 1", "tip 2", "tip 3"],
  "behavioralPreparation": ["tip 1", "tip 2", "tip 3"],
  "keyStrengths": ["strength 1", "strength 2", "strength 3"],
  "areasToImprove": ["area 1", "area 2"],
  "commonPitfalls": ["pitfall 1", "pitfall 2"]
}

Be specific and actionable.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  return JSON.parse(content || '{}');
}

export async function evaluateInterviewResponse(
  question: string,
  userResponse: string,
  context: {
    company: string;
    jobTitle: string;
    jobDescription: string;
  }
): Promise<any> {
  const prompt = `You are an expert interview evaluator. Evaluate this interview response:

Question: ${question}
Candidate's Response: ${userResponse}

Context:
Company: ${context.company}
Job Title: ${context.jobTitle}
Job Description: ${context.jobDescription}

Return a JSON object with:
{
  "score": 1-10,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "betterAnswer": "A suggested improved version of the answer",
  "feedback": "Overall feedback on the response"
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  return JSON.parse(content || '{}');
}
