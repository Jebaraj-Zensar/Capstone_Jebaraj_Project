import { Page, TestInfo } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { DataUtil } from './DataUtil';

/** Consistent, timestamped screenshots saved to /screenshots and attached to the HTML report. */
export class ScreenshotUtil {
  static readonly SCREENSHOT_DIR = path.resolve(__dirname, '../../screenshots');

  /** <project>__<test-title>__<step>__<timestamp>.png */
  static buildFileName(testInfo: TestInfo, step: string): string {
    const parts = [testInfo.project.name, testInfo.title, step].map((part) => DataUtil.sanitize(part));
    return `${parts.join('__')}__${DataUtil.timestamp()}.png`;
  }

  static async capture(page: Page, testInfo: TestInfo, step: string): Promise<string> {
    fs.mkdirSync(ScreenshotUtil.SCREENSHOT_DIR, { recursive: true });
    const filePath = path.join(ScreenshotUtil.SCREENSHOT_DIR, ScreenshotUtil.buildFileName(testInfo, step));
    const body = await page.screenshot({ path: filePath, fullPage: true });
    await testInfo.attach(step, { body, contentType: 'image/png' });
    return filePath;
  }
}
