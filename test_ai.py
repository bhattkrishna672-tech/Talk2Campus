"""Quick test to run the full async ai pipeline and see exact error."""
import asyncio
import sys
sys.path.insert(0, '.')

async def main():
    from backend.ai_service import get_gemini_response
    try:
        result = await get_gemini_response("GTU admission batao")
        text = result.get('text', '')
        is_err = 'technical problem' in text
        print("Is error?", is_err)
        print("Length:", len(text))
        print("Preview:", text[:300].encode('ascii', 'replace').decode())
    except Exception as e:
        print("EXCEPTION:", str(e))

asyncio.run(main())
