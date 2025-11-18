import os
from openai import OpenAI
from app.core.config import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

async def ask_gpt(messages):
    """GPT 호출 헬퍼"""
    model_name = os.getenv("OPENAI_DEFAULT_MODEL", "gpt-4o-mini")
    res = client.chat.completions.create(
        model=model_name,
        messages=messages,
    )
    return res.choices[0].message.content

