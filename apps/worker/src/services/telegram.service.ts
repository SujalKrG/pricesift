import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  private get botToken(): string | null {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    return token ? token : null;
  }

  async sendMessage(chatId: string, text: string): Promise<void> {
    const token = this.botToken;

    if (!token) {
      this.logger.warn(JSON.stringify({ event: "telegram_skipped_missing_bot_token" }));
      return;
    }

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Telegram send failed with status ${response.status}: ${body}`);
    }
  }
}