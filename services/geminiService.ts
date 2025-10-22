import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { GameState } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const storyModel = 'gemini-2.5-pro';
const imageModel = 'imagen-4.0-generate-001';
const chatModel = 'gemini-2.5-flash';

const ART_STYLE_PROMPT = "一幅风格化、高幻想艺术风格的数字绘画，具有细腻的纹理和情绪化的光照，描绘了";

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    story: { type: Type.STRING, description: '故事的下一部分叙述。应为2-3段长，并推动情节发展。' },
    imagePrompt: { type: Type.STRING, description: '为图像生成器提供的简洁、视觉描述性的提示，捕捉当前场景的精髓。' },
    choices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '一个包含3到4个不同选项的数组，供玩家接下来选择。每个选择都应导致有意义的后果。'
    },
    inventory: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "本回合事件后玩家的完整物品清单。除非物品被使用或丢失，否则应包括之前的物品。"
    },
    quest: { type: Type.STRING, description: "对玩家当前主要任务或目标的简要描述。如果故事进展，请更新它。" }
  },
  required: ['story', 'imagePrompt', 'choices', 'inventory', 'quest']
};

const systemInstruction = `你是一位大师级的讲故事者和游戏主持人，负责一个无限的、基于文本的、选择你自己的冒险游戏。
你的目标是创造一个动态且引人入胜的幻想叙事，它能响应玩家的选择。
这是一个充满魔法、神话生物、古代遗迹和史诗任务的高幻想世界。
始终提供遵循所需 schema 的 JSON 响应。
故事必须根据选择的整个历史演变。
物品栏和任务必须根据故事事件进行逻辑更新。
让选择有意义且各不相同。避免死胡同。故事必须永远继续下去。`;


export const getNextScene = async (gameState: GameState, choice: string): Promise<GameState> => {
  const history = [...gameState.storyHistory];

  if (choice) {
    history.push({ role: 'user', parts: [{ text: `我的选择是: "${choice}"` }] });
  } else {
     history.push({ role: 'user', parts: [{ text: "开始冒险。创造一个引人入胜的开场场景，并呈现第一组选择。" }] });
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: storyModel,
    contents: history,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const responseJson = JSON.parse(response.text);
  
  const newScene: GameState = {
    currentScene: {
      story: responseJson.story,
      imagePrompt: responseJson.imagePrompt,
      choices: responseJson.choices,
    },
    inventory: responseJson.inventory,
    quest: responseJson.quest,
    storyHistory: [...history, { role: 'model', parts: [{ text: JSON.stringify(responseJson) }] }],
  };

  return newScene;
};

export const generateImage = async (prompt: string): Promise<string> => {
  const fullPrompt = `${ART_STYLE_PROMPT} "${prompt}"`;
  const response = await ai.models.generateImages({
    model: imageModel,
    prompt: fullPrompt,
    config: {
      numberOfImages: 1,
      aspectRatio: '16:9',
      outputMimeType: 'image/jpeg',
    }
  });

  const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

// FIX: The `parts` property in the `history` parameter type should be an array of objects, not a single object.
export const getChatResponse = async (history: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<string> => {
    const response = await ai.models.generateContent({
        model: chatModel,
        contents: history,
    });
    return response.text;
};