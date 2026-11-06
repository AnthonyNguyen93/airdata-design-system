"use strict";
async function composeAirdataScreens(api, spec) {
    if (spec.schemaVersion !== 1 || spec.fileKey !== 'MMpjP9AnveDuv43uqRxMsQ' || api.fileKey !== spec.fileKey)
        throw Error('Open the exact Airdata file; no changes made.');
    if (spec.screens.length !== 2 || new Set(spec.screens.map(s => s.key)).size !== 2 ||
        spec.widths.length !== 2 || spec.widths.some(w => ![1024, 1440].includes(w)) || new Set(spec.widths).size !== 2 ||
        spec.screens.some(s => s.headers.length !== 5 || s.rows.length !== 4 || s.rows.some(r => r.length !== 5) || !Array.isArray(s.disabledRows) || s.disabledRows.some(i => !Number.isInteger(i) || i < 0 || i > 3)))
        throw Error('Invalid bounded screen scenario.');
    const baseline = await api.getNodeByIdAsync('0:1');
    if (!baseline || baseline.type !== 'PAGE')
        throw Error('Missing baseline page.');
    await baseline.loadAsync();
    const baselineSets = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    if (baselineSets.length !== 20 || baselineSets.reduce((n, s) => n + s.children.length, 0) !== 198)
        throw Error('Baseline inventory differs; stopped before creation.');
    const resolve = async (id, count) => {
        const n = await api.getNodeByIdAsync(id);
        if (!n || n.type !== 'COMPONENT_SET' || (count !== undefined && n.children.length !== count))
            throw Error('Missing or changed component set: ' + id);
        return n;
    };
    const input = await resolve('4075:2462', 16), table = await resolve('4045:2249', 18);
    const dates = await resolve('4103:5307', 12), buttons = await resolve('1:548', 15);
    const variant = (set, fields) => {
        const matches = set.children.filter(n => n.type === 'COMPONENT' &&
            Object.entries(fields).every(([k, v]) => n.variantProperties?.[k] === v));
        if (matches.length !== 1 || matches[0].type !== 'COMPONENT')
            throw Error('Ambiguous/missing variant: ' + JSON.stringify(fields));
        return matches[0];
    };
    const inputMaster = variant(input, { Size: 'md', State: 'default', Validation: 'default', Content: 'value' });
    const dateMaster = variant(dates, { Mode: 'single', State: 'default', Open: 'false' });
    const buttonMaster = variant(buttons, { Variant: 'primary', Size: 'md' });
    const tableMasters = ['populated', 'loading', 'empty'].map(State => variant(table, { State, Density: 'comfortable', Selection: 'none' }));
    const styles = await api.getLocalTextStylesAsync(), variables = await api.variables.getLocalVariablesAsync();
    const style = (name) => {
        const found = styles.find(s => s.name === name && s.fontName.family === 'Segoe UI');
        if (!found)
            throw Error('Missing Airdata Segoe UI text style: ' + name);
        return found;
    };
    const heading = style('Typography / Heading / Lg'), body = style('Typography / Body / Sm');
    const token = (name) => {
        const v = variables.find(v => v.name === name);
        if (!v)
            throw Error('Missing Airdata token: ' + name);
        return v;
    };
    const roles = ['Surface / Default', 'Surface / Subtle', 'Text / Primary', 'Text / Secondary'];
    roles.forEach(role => token('Semantic / Color / ' + role));
    const spaces = [8, 16, 32];
    spaces.forEach(n => token('Primitive / Space / ' + n));
    const property = (n, name, value) => {
        const keys = Object.keys(n.componentProperties).filter(k => k.split('#')[0] === name);
        if (keys.length !== 1)
            throw Error('Missing/ambiguous public property ' + name + ' on ' + n.name);
        n.setProperties({ [keys[0]]: value });
    };
    // Preflight fonts and every master text font before creating persistent nodes.
    const fonts = new Map();
    for (const s of [heading, body])
        fonts.set(JSON.stringify(s.fontName), s.fontName);
    for (const c of [inputMaster, dateMaster, buttonMaster, ...tableMasters])
        for (const t of c.findAllWithCriteria({ types: ['TEXT'] }))
            for (const seg of t.getStyledTextSegments(['fontName']))
                fonts.set(JSON.stringify(seg.fontName), seg.fontName);
    for (const font of fonts.values())
        await api.loadFontAsync(font);
    const owner = 'airdata-v1-screen-composition-v1';
    const pages = api.root.children.filter(p => p.getPluginData('airdataScreenOwner') === owner);
    if (pages.length > 1)
        throw Error('Multiple owned screen pages; manual review required.');
    let page = pages[0];
    const pageCreated = !page;
    if (!page) {
        page = api.createPage();
        page.name = 'Airdata / Product Screens';
        page.setPluginData('airdataScreenOwner', owner);
    }
    await api.setCurrentPageAsync(page);
    const created = [], reused = [];
    const paint = (role) => api.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', token('Semantic / Color / ' + role));
    const spacing = (n, field, value) => {
        n[field] = value;
        n.setBoundVariable(field, token('Primitive / Space / ' + value));
    };
    const frame = (name, width, horizontal = false) => {
        const n = api.createFrame();
        n.name = name;
        n.layoutMode = horizontal ? 'HORIZONTAL' : 'VERTICAL';
        n.resize(width, 40);
        n.primaryAxisSizingMode = horizontal ? 'FIXED' : 'AUTO';
        n.counterAxisSizingMode = horizontal ? 'AUTO' : 'FIXED';
        n.fills = [];
        n.clipsContent = false;
        spacing(n, 'itemSpacing', 16);
        return n;
    };
    const text = async (parent, value, title = false) => {
        const n = api.createText(), s = title ? heading : body;
        parent.appendChild(n);
        await n.setTextStyleIdAsync(s.id);
        n.characters = value;
        n.fills = [paint(title ? 'Text / Primary' : 'Text / Secondary')];
        n.textAutoResize = 'HEIGHT';
        n.layoutAlign = 'STRETCH';
        return n;
    };
    // Only new instances are overridden. Originals, designer edits and old pages are never traversed for writes.
    const makeInstance = (parent, master, name) => {
        const n = master.createInstance();
        parent.appendChild(n);
        n.name = name;
        return n;
    };
    const layoutTable = async (n, width, scenario, populated) => {
        const widths = [48, 120, width - 568, 144, 136, 120];
        n.resize(width, n.height);
        n.primaryAxisSizingMode = 'AUTO';
        n.counterAxisSizingMode = 'FIXED';
        for (const band of n.children) {
            if (!('resize' in band))
                continue;
            band.resize(width, band.height);
            if (band.name !== 'Header' && !band.name.startsWith('Booking'))
                continue;
            if (!('children' in band) || band.children.length !== 6)
                throw Error('Unexpected table column structure.');
            const rowIndex = band.name === 'Header' ? -1 : Number(band.name.split(' ')[1]) - 1;
            if (rowIndex >= 0 && band.type === 'INSTANCE') {
                const main = await band.getMainComponentAsync();
                if (!main || main.parent?.type !== 'COMPONENT_SET')
                    throw Error('Missing linked row master.');
                const desired = variant(main.parent, { Density: 'comfortable', State: scenario.disabledRows.includes(rowIndex) ? 'disabled' : 'default' });
                if (desired.id !== main.id)
                    band.swapComponent(desired);
            }
            const height = rowIndex < 0 ? 64 : 88;
            band.resize(width, height);
            for (let col = 0; col < 6; col++) {
                const cell = band.children[col];
                if (cell.type !== 'INSTANCE')
                    throw Error('Expected linked table cell.');
                cell.resize(widths[col], height);
                if (!col)
                    continue;
                property(cell, 'Text', rowIndex < 0 ? scenario.headers[col - 1] : scenario.rows[rowIndex][col - 1]);
                for (const label of cell.findAllWithCriteria({ types: ['TEXT'] })) {
                    label.textAutoResize = 'HEIGHT';
                    label.resize(Math.max(24, widths[col] - 32), label.height);
                }
            }
        }
        if (populated && n.children.filter(c => c.name.startsWith('Booking')).length !== 4)
            throw Error('Expected four linked rows.');
    };
    try {
        for (const [screenIndex, scenario] of spec.screens.entries())
            for (const [widthIndex, width] of spec.widths.entries()) {
                const key = scenario.key + ':' + width;
                const existing = page.children.filter(n => n.getPluginData('airdataScreenKey') === key);
                if (existing.length) {
                    if (existing.length !== 1 || existing[0].getPluginData('airdataScreenStatus') !== 'complete')
                        throw Error('Partial/duplicate screen; preserve and review: ' + key);
                    reused.push(existing[0].id);
                    continue;
                }
                const root = frame(scenario.title + ' / ' + width, width);
                created.push(root);
                page.appendChild(root);
                root.setPluginData('airdataScreenKey', key);
                root.setPluginData('airdataScreenStatus', 'building');
                root.fills = [paint('Surface / Subtle')];
                root.x = widthIndex * 1560;
                root.y = screenIndex * 2000;
                for (const field of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'])
                    spacing(root, field, 32);
                const contentWidth = width - 64;
                await text(root, scenario.title, true);
                await text(root, scenario.subtitle);
                const filters = frame('Filters / linked components', contentWidth, true);
                root.appendChild(filters);
                const search = makeInstance(filters, inputMaster, 'Search / wired Input');
                for (const [name, value] of Object.entries({ LabelText: scenario.searchLabel, Value: scenario.searchValue, HasLabel: true, HasHelperText: false, HasErrorMessage: false }))
                    property(search, name, value);
                search.resize(contentWidth - 344, search.height);
                search.layoutGrow = 1;
                const date = makeInstance(filters, dateMaster, 'Date / v5 DatePicker');
                const dateValue = date.children.find(n => n.name === 'Date value');
                if (!dateValue || dateValue.type !== 'INSTANCE')
                    throw Error('Missing exposed DatePicker Input.');
                property(dateValue, 'LabelText', scenario.dateLabel);
                property(dateValue, 'Value', scenario.dateValue);
                const actions = frame('Actions / linked Button', contentWidth, true);
                root.appendChild(actions);
                const primary = makeInstance(actions, buttonMaster, scenario.primaryAction);
                property(primary, 'Label', scenario.primaryAction);
                await text(root, scenario.summary);
                for (let i = 0; i < tableMasters.length; i++) {
                    await text(root, ['Dữ liệu / nội dung dài', 'Trạng thái tải (thiết kế)', 'Không có kết quả (thiết kế)'][i]);
                    const n = makeInstance(root, tableMasters[i], ['Results / populated', 'Results / loading', 'Results / empty'][i]);
                    await layoutTable(n, contentWidth, scenario, i === 0);
                }
                await text(root, scenario.limitations);
                root.setPluginData('airdataScreenCheckpoint', spec.checkpoint);
                root.setPluginData('airdataScreenStatus', 'complete');
            }
    }
    catch (error) {
        // Roll back only nodes created by this invocation; never delete user nodes.
        for (const root of created)
            if (!root.removed)
                root.remove();
        if (pageCreated && page.children.length === 0)
            page.remove();
        throw error;
    }
    const all = [...created.map(n => n.id), ...reused];
    if (created.length) {
        page.selection = created;
        api.viewport.scrollAndZoomIntoView(created);
    }
    return { pageId: page.id, screenIds: all, created: created.length, reused: reused.length,
        evidence: 'Native composition code; requires live Figma execution and layout audit',
        nativeQARun: false, productionParity: false, checkpoint: spec.checkpoint };
}

const AIRDATA_SCREEN_SPEC = {"schemaVersion":1,"fileKey":"MMpjP9AnveDuv43uqRxMsQ","checkpoint":"5d03c74618d4750f71d924e9b8a0ec60b5efdbf3","widths":[1440,1024],"screens":[{"key":"booking","title":"Quản lý đặt chỗ & vé máy bay","subtitle":"Airdata · Điều hành vé · Dữ liệu mẫu, không kết nối hệ thống đặt chỗ","searchLabel":"Mã đặt chỗ / hành khách","searchValue":"AD26HN · Nguyễn Thị Minh Anh","dateLabel":"Ngày khởi hành","dateValue":"06/11/2026","primaryAction":"Tạo đặt chỗ","summary":"4 đặt chỗ · 2 đã xuất vé · 1 chờ xuất vé · 1 đã hủy","headers":["Mã đặt chỗ","Hành khách / hành trình","Khởi hành","Trạng thái","Tổng tiền"],"rows":[["AD26HN","Nguyễn Thị Minh Anh · HAN → SGN · VN 216","06/11 · 08:30","Đã xuất vé","2.450.000 ₫"],["AD26DN","Trần Hoàng Long · HAN → DAD · VJ 503","06/11 · 09:15","Đã xuất vé","1.280.000 ₫"],["AD26PQ","Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · HAN → PQC · QH 203","06/11 · 10:45","Chờ xuất vé","1.950.000 ₫"],["AD26CX","Lê Quốc Bảo · SGN → CXR · VN 725","06/11 · 12:10","Đã hủy","1.650.000 ₫"]],"limitations":"Tìm kiếm, lọc, xuất vé, sắp xếp và phân trang là thiết kế; chưa có API đặt chỗ. Calendar chỉ mở/đóng theo prototype v5.","disabledRows":[3]},{"key":"accounting","title":"Quản lý hóa đơn & kế toán","subtitle":"Airdata · Công nợ khách hàng · Dữ liệu mẫu, không phát hành hóa đơn thật","searchLabel":"Số hóa đơn / khách hàng","searchValue":"HD-2026 · Công ty Du lịch Hàng không","dateLabel":"Ngày hạch toán","dateValue":"06/11/2026","primaryAction":"Lập hóa đơn","summary":"4 hóa đơn · Đã thu 3.730.000 ₫ · Còn phải thu 3.600.000 ₫","headers":["Số hóa đơn","Khách hàng / diễn giải","Hạn thanh toán","Trạng thái","Còn phải thu"],"rows":[["HD-00126","Công ty Du lịch Hàng không · Vé AD26HN","06/11/2026","Đã thanh toán","0 ₫"],["HD-00127","Trần Hoàng Long · Vé AD26DN","08/11/2026","Đã thanh toán","0 ₫"],["HD-00128","Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · Đoàn khách tháng 11","05/11/2026","Quá hạn","1.950.000 ₫"],["HD-00129","Công ty Vận tải Quốc tế · Đối soát vé & phí dịch vụ","12/11/2026","Chưa thanh toán","1.650.000 ₫"]],"limitations":"Lập hóa đơn, thu tiền, đối soát, tính thuế và xuất dữ liệu là thiết kế; chưa có engine kế toán hoặc tích hợp hóa đơn điện tử.","disabledRows":[]}]};
figma.showUI(__html__, { width: 460, height: 420 });
let airdataScreenBusy = false;
figma.ui.onmessage = async message => {
  if (message.type !== 'COMPOSE_SCREENS' || airdataScreenBusy) return;
  airdataScreenBusy = true;
  try { const result = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
    figma.ui.postMessage({type:'RESULT', ...result});
  } catch (error) { figma.ui.postMessage({type:'ERROR', message:String(error)}); }
  finally { airdataScreenBusy = false; }
};
