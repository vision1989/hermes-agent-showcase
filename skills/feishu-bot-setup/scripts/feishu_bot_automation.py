#!/usr/bin/env python3
"""
Feishu Bot Full Automation Script
一键完成飞书自建应用机器人配置：权限批量导入、长连接事件订阅、版本管理发布。
"""

import sys
import json
import argparse
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

DEFAULT_SCOPES = [
    "im:message",
    "im:message:send_as_bot",
    "im:message.p2p_msg:readonly",
    "im:message.group_at_msg:readonly",
    "im:message.group_msg",
    "im:chat:readonly",
    "im:chat",
    "im:resource",
    "contact:user.employee_id:readonly",
    "contact:user.base:readonly"
]

async def deep_scroll_to_bottom(page):
    """深度递归滚动页面中所有的滚动容器至底部"""
    await page.evaluate('''() => {
        function scrollAll(node) {
            if (node.scrollHeight > node.clientHeight) {
                node.scrollTop = node.scrollHeight;
            }
            for (let child of node.children) {
                scrollAll(child);
            }
        }
        scrollAll(document.body);
        window.scrollTo(0, document.body.scrollHeight || 9999);
    }''')
    await page.wait_for_timeout(1000)

async def configure_permissions(page, app_id, scopes):
    """批量导入并开通应用权限"""
    print(">>> [1/3] 配置权限管理...")
    await page.goto(f"https://open.feishu.cn/app/{app_id}/auth?lang=zh-CN", wait_until="domcontentloaded")
    await page.wait_for_timeout(3000)

    # 1. 寻找【批量处理】按钮
    batch_btn = page.locator("button:has-text('批量处理'), span:has-text('批量处理')").first
    if await batch_btn.count() > 0:
        await batch_btn.click()
        await page.wait_for_timeout(1000)
        
        # 点击【批量导入/导出权限】
        import_menu = page.locator(".ud__dropdown-menu-item:has-text('批量导入'), text='批量导入/导出权限'").first
        if await import_menu.count() > 0:
            await import_menu.click()
            await page.wait_for_timeout(2000)

            # 在弹窗的 Monaco Editor 中填入 JSON
            json_str = json.dumps({"api_scopes": scopes}, indent=2)
            await page.evaluate(f'''(code) => {{
                if (window.monaco && window.monaco.editor) {{
                    let eds = window.monaco.editor.getEditors();
                    if (eds && eds.length > 0) {{
                        eds[0].setValue(code);
                    }}
                }}
            }}''', json_str)
            await page.wait_for_timeout(1000)

            # 点击确定导入
            cfm = page.locator(".ud__modal-footer button:has-text('确定')").last
            if await cfm.count() > 0:
                await cfm.click()
                await page.wait_for_timeout(2500)

    # 2. 点击申请开通
    apply_btn = page.locator("button:has-text('批量申请'), button:has-text('申请开通')").first
    if await apply_btn.count() > 0 and await apply_btn.is_visible() and not await apply_btn.is_disabled():
        await apply_btn.click()
        await page.wait_for_timeout(2000)
        modal_cfm = page.locator(".ud__modal-footer button:has-text('确定'), .ud__modal-footer button:has-text('确认')").last
        if await modal_cfm.count() > 0 and await modal_cfm.is_visible():
            await modal_cfm.click()
            await page.wait_for_timeout(2500)
    print(">>> 权限配置处理完毕！")

async def configure_events(page, app_id):
    """配置长连接订阅方式并添加接收消息事件"""
    print(">>> [2/3] 配置事件与回调 (长连接模式)...")
    await page.goto(f"https://open.feishu.cn/app/{app_id}/event?lang=zh-CN", wait_until="domcontentloaded")
    await page.wait_for_timeout(3000)

    # 1. 检查是否需要展开长连接配置
    title_el = page.locator("text='订阅方式'").first
    if await title_el.count() > 0:
        box = await title_el.bounding_box()
        if box:
            # 点击铅笔图标
            await page.mouse.click(box['x'] + box['width'] + 15, box['y'] + box['height'] / 2)
            await page.wait_for_timeout(1500)

    # 选中【使用 长连接】
    ws_radio = page.locator("text='使用 长连接', text='使用长连接', text='长连接'").first
    if await ws_radio.count() > 0 and await ws_radio.is_visible():
        await ws_radio.click()
        await page.wait_for_timeout(500)

        # 深度滚动并保存长连接配置
        await deep_scroll_to_bottom(page)
        save_btn = page.locator("button:has-text('保存')").first
        if await save_btn.count() > 0 and await save_btn.is_visible():
            await save_btn.click()
            await page.wait_for_timeout(2500)

    # 2. 点击【添加事件】
    add_btn = page.locator("button:has-text('添加事件')").first
    if await add_btn.count() > 0 and not await add_btn.is_disabled():
        print(">>> 打开添加事件抽屉...")
        await add_btn.click()
        await page.wait_for_timeout(2000)

        # 搜索“接收消息”
        s_box = page.locator(".ud__modal input, input[placeholder*='搜索']").first
        if await s_box.count() > 0:
            await s_box.fill("接收消息")
            await page.keyboard.press("Enter")
            await page.wait_for_timeout(1000)

        # 勾选复选框
        chks = await page.locator(".ud__modal input[type='checkbox']").all()
        for c in chks:
            if not await c.is_checked():
                await c.click()
                await page.wait_for_timeout(200)

        # 点击弹窗底部的【添加】按钮
        await page.evaluate('''() => {
            let btns = Array.from(document.querySelectorAll('.ud__modal-footer button, .ud__modal button, button'));
            let addBtn = btns.find(b => b.textContent.trim() === '添加' || b.textContent.trim() === '确定');
            if (addBtn) addBtn.click();
        }''')
        await page.wait_for_timeout(3000)
    print(">>> 事件订阅配置完毕！")

async def publish_version(page, app_id, version_str="1.0.0", change_desc="自动配置机器人并发布上线"):
    """发布新版本确保线上生效"""
    print(f">>> [3/3] 提交版本发布 ({version_str})...")
    await page.goto(f"https://open.feishu.cn/app/{app_id}/version?lang=zh-CN", wait_until="domcontentloaded")
    await page.wait_for_timeout(2500)

    # 检查是否有【创建版本】按钮
    cv = page.locator("button:has-text('创建版本')").first
    if await cv.count() > 0 and await cv.is_visible():
        await cv.click()
        await page.wait_for_timeout(2000)

        # 等待表单
        await page.wait_for_selector("input", timeout=10000)
        inps = await page.locator("input").all()
        for inp in inps:
            if await inp.is_visible():
                await inp.fill(version_str)
                break

        ta = page.locator("textarea").first
        if await ta.count() > 0:
            await ta.fill(change_desc)

        # 滚动到底部并勾选可用范围开关
        await deep_scroll_to_bottom(page)
        chks = await page.locator("input[type='checkbox']").all()
        for c in chks:
            try:
                if not await c.is_checked():
                    await c.click()
            except Exception:
                pass

        # 点击保存
        save_btn = page.locator("button:has-text('保存')").last
        if await save_btn.count() > 0:
            await save_btn.click()
            await page.wait_for_timeout(2500)

        # 弹窗确认
        cfm = page.locator(".ud__modal-footer button:has-text('确认发布'), .ud__modal-footer button:has-text('确定')").last
        if await cfm.count() > 0 and await cfm.is_visible():
            await cfm.click()
            await page.wait_for_timeout(4000)
            
    print(">>> 飞书开放平台版本发布流程全部完成！")

async def main():
    parser = argparse.ArgumentParser(description="Feishu Bot Setup Automation")
    parser.add_argument("--app-id", required=True, help="Feishu App ID (e.g. cli_xxx)")
    parser.add_argument("--user-data-dir", default="./feishu_user_data", help="Browser User Data Dir")
    parser.add_argument("--version", default="1.0.1", help="Version string to publish")
    args = parser.parse_args()

    async with async_playwright() as p:
        browser = await p.chromium.launch_persistent_context(
            user_data_dir=args.user_data_dir,
            headless=False,
            viewport={"width": 1440, "height": 900},
            args=["--disable-blink-features=AutomationControlled"]
        )
        page = browser.pages[0] if browser.pages else await browser.new_page()

        try:
            await configure_permissions(page, args.app_id, DEFAULT_SCOPES)
            await configure_events(page, args.app_id)
            await publish_version(page, args.app_id, args.version)
        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
