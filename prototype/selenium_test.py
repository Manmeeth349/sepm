"""Case 55 — Appendix G Selenium WebDriver Automation Skeleton."""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


def run_visit_ui_check(base_url="http://127.0.0.1:3000"):
    driver = webdriver.Chrome()
    try:
        driver.get(base_url)
        wait = WebDriverWait(driver, 10)
        code_input = wait.until(
            EC.presence_of_element_located((By.ID, "participant_code"))
        )
        code_input.clear()
        code_input.send_keys("ST-456")
        driver.find_element(By.ID, "visit_date").clear()
        driver.find_element(By.ID, "visit_date").send_keys("2026-01-15")
    finally:
        driver.quit()


if __name__ == "__main__":
    run_visit_ui_check()
