import * as webdriver from "selenium-webdriver";
import {nativeClick, waitFor} from "./util";

export function getActions(driver: webdriver.WebDriver) {
  return {
    async clickGetMenuButton() {
      const getMenuButton = driver.findElement(webdriver.By.css("[data-testid=get_menu_button]"));
      await getMenuButton.click();
    },
    async inputFile(path: string) {
      const fileInput = driver.findElement(webdriver.By.css("[data-testid=file_input] input[type=file]"));
      await fileInput.sendKeys(path);
    },
    async inputSecretPath(path: string) {
      const secretPathField = driver.findElement(webdriver.By.css("[data-testid=secret_path_input]"));
      const secretPathInput = secretPathField.findElement(webdriver.By.css("input"));
      await secretPathInput.click();
      const secretPathClearButton = secretPathField.findElement(webdriver.By.css("[aria-label='Clear Secret path']"));
      await secretPathClearButton.click();
      await secretPathInput.sendKeys(path);
    },
    async togglePasswordlessSwitch() {
      const passwordlessSwitch = driver.findElement(webdriver.By.css("[data-testid=passwordless_switch] input[type=checkbox]"));
      // NOTE: e.click() causes "Element <input id="..." type="checkbox"> is not clickable at point because another element <div class="..."> obscures it"
      await nativeClick(driver, passwordlessSwitch);
    },
    async togglePasswordlessSendAndVerifySwitch() {
      const passwordlessSendAndVerifySwitch = driver.findElement(webdriver.By.css("[data-testid=passwordless_send_and_verify_switch] input[type=checkbox]"));
      // NOTE: e.click() causes "Element <input id="..." type="checkbox"> is not clickable at point because another element <div class="..."> obscures it"
      await nativeClick(driver, passwordlessSendAndVerifySwitch);
    },
    async togglePasswordSwitch() {
      const passwordSwitchLocator = webdriver.By.css("[data-testid=password_switch] input[type=checkbox]");
      const passwordSwitch = await driver.wait(webdriver.until.elementLocated(passwordSwitchLocator), 10000);
      // NOTE: passwordSwitch.click() causes "Element <input id="..." type="checkbox"> is not clickable at point because another element <div class="..."> obscures it"
      await nativeClick(driver, passwordSwitch);
    },
    async inputPassword(password: string) {
      const passwordInput = driver.findElement(webdriver.By.css("[data-testid=password_input] input"));
      await passwordInput.sendKeys(password);
    },
    async clickSendButton() {
      const sendButton = driver.findElement(webdriver.By.css("[data-testid=send_button]"));
      await sendButton.click();
    },
    async clickMoreOptionsButton() {
      const moreOptionsButton = driver.findElement(webdriver.By.css("[data-testid=more_options_button]"));
      await moreOptionsButton.click();
    },
    async clickDownloadButton() {
      const downloadButton = driver.findElement(webdriver.By.css("[data-testid=download_button]"));
      await downloadButton.click();
    },
    async clickViewButton() {
      const viewButton = driver.findElement(webdriver.By.css("[data-testid=view_button]"));
      await viewButton.click();
    },
    retryDownloadButtonIfNeed(): () => void {
      let done = false;
      (async () => {
        let retryDownloadButton: webdriver.WebElement;
        while (true) {
          try {
            retryDownloadButton = await driver.findElement(webdriver.By.css("[data-testid=retry_download_button]"));
            const href = await retryDownloadButton.getAttribute("href");
            if (href?.includes("/sw-download/")) {
              break;
            }
          } catch (e) {
          }
          await new Promise(resolve => setTimeout(resolve, 500));
          if (done) {
            return;
          }
        }
        await driver.executeScript((button: HTMLElement) => {
          window.scrollTo(0, button.offsetTop)
        }, retryDownloadButton);
        // GitHub Actions frequently fails in 2 seconds.
        await new Promise(resolve => setTimeout(resolve, 5000));
        await retryDownloadButton.click();
      })().catch(e => console.error("failed to run retryDownloadButtonIfNeed()", e));
      return () => { done = true };
    },
    async clickPasswordlessVerifiedButton0() {
      const passwordlessVerifiedButton0Locator = webdriver.By.css("[data-testid=expand_panel_0] [data-testid=passwordless_verified_button]");
      const passwordlessVerifiedButton0 = await driver.wait(webdriver.until.elementLocated(passwordlessVerifiedButton0Locator), 10000);
      await passwordlessVerifiedButton0.click();
    },
    async getImage0BlobUrlInView(): Promise<string> {
      const findImage0InView = () => driver.findElement(webdriver.By.xpath("//*[@data-testid='expand_panel_0']//*[@data-testid='image' and contains(@src, 'blob:')]"));
      const src = await (await waitFor(async () => findImage0InView())).getAttribute("src");
      if (src === null) {
        throw new Error("Missing src on the image preview");
      }
      return src;
    },
  };
}
