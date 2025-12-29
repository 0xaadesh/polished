// Disable OpenAI agents tracing to avoid warnings
process.env.OPENAI_AGENTS_DISABLE_TRACING = '1';

const { Agent, run } = require('@openai/agents');
const { groq } = require('@ai-sdk/groq');
const { aisdk } = require('@openai/agents-extensions');
const { loadSettings } = require('./settings-store');

let grammarAgent = null;

function initializeAgent() {
  const settings = loadSettings();
  
  if (!settings.apiKey) {
    throw new Error('API key not configured. Please set it in Settings.');
  }
  
  // Set API key in environment for groq SDK
  process.env.GROQ_API_KEY = settings.apiKey;
  
  const model = aisdk(groq("openai/gpt-oss-20b"));
  
  grammarAgent = new Agent({
    name: 'Grammar Corrector',
    instructions: settings.systemPrompt || 'You are a grammar correction assistant. Correct the user\'s text grammatically. Only return the corrected text without any explanations or additional comments.',
    model,
  });
}

async function correctGrammar(text) {
  try {
    if (!text || !text.trim()) {
      throw new Error('No text provided');
    }
    
    // Reinitialize agent in case settings changed
    initializeAgent();
    
    if (!grammarAgent) {
      throw new Error('Agent not initialized. Please check your settings.');
    }
    
    const result = await run(grammarAgent, `Correct the following text grammatically: ${text}`);
    return result.finalOutput.trim();
  } catch (error) {
    console.error('Grammar correction error:', error);
    throw error;
  }
}

module.exports = { correctGrammar };

