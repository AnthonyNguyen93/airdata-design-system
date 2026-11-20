"use strict";
// Existing public Value is authoritative, including intentional A/H and empty strings.
// Rendered glyphs cannot establish that a designer's property value is corrupt.
function airdataExistingSearchValue(search) {
    const keys = Object.keys(search.componentProperties).filter(k => k.split('#')[0] === 'Value');
    if (keys.length !== 1)
        throw Error('Cannot repair search display: missing/ambiguous Value');
    const value = search.componentProperties[keys[0]];
    if (value.type !== 'TEXT' || typeof value.value !== 'string')
        throw Error('Cannot repair search display: invalid Value');
    return value.value;
}
async function composeAirdataScreens(api, spec) {
    if (spec.schemaVersion !== 1 || spec.fileKey !== 'MMpjP9AnveDuv43uqRxMsQ')
        throw Error('Invalid bounded screen scenario.');
    if (api.fileKey && api.fileKey !== spec.fileKey)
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
    const protectedRoots = [...baselineSets, input, table, dates];
    const protectedBefore = airdataScreenSnapshot(protectedRoots);
    const inputMaster = variant(input, { Size: 'md', State: 'default', Validation: 'default', Content: 'value' });
    const dateMaster = variant(dates, { Mode: 'single', State: 'default', Open: 'false' });
    const buttonMaster = variant(buttons, { Variant: 'primary', Size: 'md' });
    const tableMasters = ['populated', 'loading', 'empty'].map(State => variant(table, { State, Density: 'comfortable', Selection: 'none' }));
    const styles = await api.getLocalTextStylesAsync(), variables = await api.variables.getLocalVariablesAsync();
    const style = (name) => {
        const found = styles.find(s => s.name === name && s.fontName.family === 'Airdata UI');
        if (!found)
            throw Error('Missing Airdata Airdata UI text style: ' + name);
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
    const collections = typeof api.variables?.getLocalVariableCollectionsAsync === 'function'
        ? await api.variables.getLocalVariableCollectionsAsync()
        : [];
    if (collections.length > 0) {
        const hasAirdataCollection = collections.some(c => c.id === 'VariableCollectionId:4038:84' ||
            c.name.includes('DS') ||
            c.name.includes('Airdata') ||
            c.modes.some(m => m.name === 'Brand' || m.name === 'Light'));
        if (!hasAirdataCollection && !api.fileKey)
            throw Error('Missing Airdata variable collection evidence; stopped before creation.');
    }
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
    const requireProperties = (n, names) => {
        const defs = n.type === 'INSTANCE'
            ? n.componentProperties
            : (n.parent?.type === 'COMPONENT_SET'
                ? n.parent.componentPropertyDefinitions
                : n.componentPropertyDefinitions);
        for (const name of names) {
            const keys = Object.keys(defs).filter(k => k.split('#')[0] === name);
            if (keys.length !== 1)
                throw Error('Preflight missing property ' + name + ' on ' + n.name);
            if (defs[keys[0]].type !== (name.startsWith('Has') ? 'BOOLEAN' : 'TEXT'))
                throw Error('Preflight invalid property type ' + name);
        }
    };
    requireProperties(inputMaster, ['LabelText', 'Value', 'HasLabel', 'HasHelperText', 'HasErrorMessage']);
    requireProperties(buttonMaster, ['Label']);
    const dateField = dateMaster.children.find(n => n.name === 'Date value');
    if (!dateField || dateField.type !== 'INSTANCE')
        throw Error('Preflight missing DatePicker Input');
    requireProperties(dateField, ['LabelText', 'Value']);
    for (const master of tableMasters)
        for (const band of master.children)
            if (band.name === 'Header' || band.name.startsWith('Booking')) {
                if (!('children' in band) || band.children.length !== 6)
                    throw Error('Preflight invalid table structure');
                if (band.type === 'INSTANCE' && band.name.startsWith('Booking')) {
                    const main = await band.getMainComponentAsync();
                    if (!main || main.parent?.type !== 'COMPONENT_SET')
                        throw Error('Preflight missing row master');
                    for (const State of ['default', 'disabled'])
                        variant(main.parent, { Density: 'comfortable', State });
                }
                for (const cell of band.children.slice(1)) {
                    if (cell.type !== 'INSTANCE')
                        throw Error('Preflight invalid cell');
                    requireProperties(cell, ['Text']);
                }
            }
    for (const role of roles) {
        const value = token('Semantic / Color / ' + role).resolveForConsumer(inputMaster);
        if (value.resolvedType !== 'COLOR' || !value.value || typeof value.value !== 'object' || !('r' in value.value) || ![value.value.r, value.value.g, value.value.b].every(c => Number.isFinite(c) && c >= 0 && c <= 1))
            throw Error('Unresolved color ' + role);
    }
    const preflight = { passed: true, readOnly: true, documentWrites: 0, baselineSets: 20, baselineVariants: 198, fontCount: fonts.size };
    const owner = 'airdata-v1-screen-composition-v1';
    const pages = api.root.children.filter(p => p.getPluginData('airdataScreenOwner') === owner);
    if (pages.length > 1)
        throw Error('Multiple owned screen pages; manual review required.');
    let page = pages[0];
    if (page)
        await page.loadAsync();
    const reusedRoots = [];
    if (page)
        for (const scenario of spec.screens)
            for (const width of spec.widths) {
                const key = scenario.key + ':' + width;
                const found = page.children.filter(n => n.getPluginData('airdataScreenKey') === key);
                if (found.length && (found.length !== 1 || found[0].type !== 'FRAME' || found[0].getPluginData('airdataScreenStatus') !== 'complete'))
                    throw Error('Partial/duplicate screen; preserve and review: ' + key);
                if (found[0]?.type === 'FRAME')
                    reusedRoots.push(found[0]);
            }
    let reusedBefore = airdataScreenSnapshot(reusedRoots);
    const pageCreated = !page;
    if (!page) {
        page = api.createPage();
        page.name = 'Airdata / Product Screens';
        page.setPluginData('airdataScreenOwner', owner);
    }
    await api.setCurrentPageAsync(page);
    const created = [], reused = [];
    // Only composer-created surfaces/text: seed resolved RGB and retain the alias.
    // Core generators and repaired source masters are not rewritten.
    const paint = (role, consumer) => {
        const variable = token('Semantic / Color / ' + role), resolved = variable.resolveForConsumer(consumer);
        if (resolved.resolvedType !== 'COLOR' || !resolved.value || typeof resolved.value !== 'object' || !('r' in resolved.value))
            throw Error('Unresolved paint ' + role);
        const value = resolved.value;
        const bound = api.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: value.r, g: value.g, b: value.b } }, 'color', variable);
        if (bound.boundVariables?.color?.id !== variable.id)
            throw Error('Paint alias not retained: ' + role);
        return { ...bound, color: { r: value.r, g: value.g, b: value.b }, opacity: 'a' in value ? value.a : 1 };
    };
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
        n.fills = [paint(title ? 'Text / Primary' : 'Text / Secondary', n)];
        n.textAutoResize = 'HEIGHT';
        n.layoutAlign = 'STRETCH';
        return n;
    };
    // Only new instances are overridden. Originals, designer edits and old pages are never traversed for writes.
    const makeInstance = (parent, master, name) => {
        const n = master.createInstance();
        parent.appendChild(n);
        n.name = name;
        n.setPluginData('airdataExpectedMain', master.id);
        return n;
    };
    const layoutTable = async (n, width, scenario, populated, preserveContent = false) => {
        const widths = [48, 120, width - 568, 144, 136, 120];
        n.resize(width, n.height);
        n.primaryAxisSizingMode = 'AUTO';
        n.counterAxisSizingMode = 'FIXED';
        if ('layoutAlign' in n)
            n.layoutAlign = 'STRETCH';
        if ('layoutSizingHorizontal' in n)
            n.layoutSizingHorizontal = 'FILL';
        for (const band of n.children) {
            if (!('resize' in band))
                continue;
            if ('layoutAlign' in band)
                band.layoutAlign = 'STRETCH';
            if ('layoutSizingHorizontal' in band)
                band.layoutSizingHorizontal = 'FILL';
            if ('primaryAxisSizingMode' in band)
                band.primaryAxisSizingMode = 'FIXED';
            if (band.name === 'Empty' || band.name === 'Pagination') {
                band.resize(width, band.height);
                continue;
            }
            if (band.name.startsWith('Loading Row')) {
                const height = 45;
                band.resize(width, height);
                if ('children' in band && band.children.length === 6) {
                    for (let col = 0; col < 6; col++) {
                        const cell = band.children[col];
                        if (!('resize' in cell))
                            throw Error('Loading cell cannot resize');
                        if ('layoutSizingHorizontal' in cell)
                            cell.layoutSizingHorizontal = col === 2 ? 'FILL' : 'FIXED';
                        if ('layoutGrow' in cell)
                            cell.layoutGrow = col === 2 ? 1 : 0;
                        cell.resize(widths[col], height);
                        if ('resizeWithoutConstraints' in cell) {
                            try {
                                cell.resizeWithoutConstraints(widths[col], height);
                            }
                            catch (_) { }
                        }
                        if ('findOne' in cell) {
                            const skeleton = cell.findOne(n => n.name === 'Skeleton');
                            if (skeleton && 'resize' in skeleton) {
                                const rectW = col === 0 ? 16 : Math.max(16, (widths[col] - 32) * [0.9, 0.75, 0.45][col % 3]);
                                skeleton.resize(rectW, 16);
                            }
                        }
                    }
                }
                continue;
            }
            if (band.name !== 'Header' && !band.name.startsWith('Booking'))
                continue;
            if (!('children' in band) || band.children.length !== 6)
                throw Error('Unexpected table column structure.');
            const rowIndex = band.name === 'Header' ? -1 : Number(band.name.split(' ')[1]) - 1;
            if (!preserveContent && rowIndex >= 0 && band.type === 'INSTANCE') {
                const main = await band.getMainComponentAsync();
                if (!main || main.parent?.type !== 'COMPONENT_SET')
                    throw Error('Missing linked row master.');
                const desired = variant(main.parent, { Density: 'comfortable', State: scenario.disabledRows.includes(rowIndex) ? 'disabled' : 'default' });
                if (desired.id !== main.id)
                    band.swapComponent(desired);
            }
            let height = rowIndex < 0 ? 64 : (rowIndex === 2 ? 96 : 88);
            band.resize(width, height);
            if ('layoutAlign' in band)
                band.layoutAlign = 'STRETCH';
            if ('layoutSizingHorizontal' in band)
                band.layoutSizingHorizontal = 'FILL';
            if ('primaryAxisSizingMode' in band)
                band.primaryAxisSizingMode = 'FIXED';
            for (let col = 0; col < 6; col++) {
                const cell = band.children[col];
                if (cell.type !== 'INSTANCE')
                    throw Error('Expected linked table cell.');
                if ('layoutSizingHorizontal' in cell)
                    cell.layoutSizingHorizontal = col === 2 ? 'FILL' : 'FIXED';
                cell.layoutGrow = col === 2 ? 1 : 0;
                cell.resize(widths[col], height);
                if ('resizeWithoutConstraints' in cell) {
                    try {
                        cell.resizeWithoutConstraints(widths[col], height);
                    }
                    catch (_) { }
                }
                if (!col)
                    continue;
                const targetText = rowIndex < 0 ? scenario.headers[col - 1] : scenario.rows[rowIndex][col - 1];
                if (!preserveContent)
                    property(cell, 'Text', targetText);
                for (const label of cell.findAllWithCriteria({ types: ['TEXT'] })) {
                    label.textAutoResize = 'HEIGHT';
                    label.layoutGrow = 1;
                    label.resize(Math.max(24, widths[col] - 32), label.height);
                    if ('resizeWithoutConstraints' in label) {
                        try {
                            label.resizeWithoutConstraints(Math.max(24, widths[col] - 32), label.height);
                        }
                        catch (_) { }
                    }
                    if (label.height + 28 > height) {
                        height = Math.ceil(label.height + 32);
                    }
                }
            }
            if (height > (rowIndex < 0 ? 64 : (rowIndex === 2 ? 96 : 88))) {
                band.resize(width, height);
                for (let col = 0; col < 6; col++) {
                    const cell = band.children[col];
                    if (!('resize' in cell))
                        throw Error('Table cell cannot resize');
                    cell.resize(widths[col], height);
                    if ('resizeWithoutConstraints' in cell) {
                        try {
                            cell.resizeWithoutConstraints(widths[col], height);
                        }
                        catch (_) { }
                    }
                }
            }
        }
        if (populated && n.children.filter(c => c.name.startsWith('Booking')).length !== 4)
            throw Error('Expected four linked rows.');
    };
    try {
        for (const scenario of spec.screens)
            for (const width of spec.widths) {
                const key = scenario.key + ':' + width;
                const existing = page.children.filter(n => n.getPluginData('airdataScreenKey') === key);
                if (existing.length) {
                    if (existing.length !== 1 || existing[0].getPluginData('airdataScreenStatus') !== 'complete')
                        throw Error('Partial/duplicate screen; preserve and review: ' + key);
                    const root = existing[0];
                    reused.push(root.id);
                    const contentWidth = width - 64;
                    // In-place layout repair for existing frames (e.g. from previous runs)
                    const populatedTable = root.children.find(n => n.name === 'Results / populated');
                    const filters = root.children.find(n => n.name === 'Filters / linked components');
                    const search = filters?.children.find(n => n.name.startsWith('Search'));
                    const box = search?.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
                    const valText = box?.children.find(n => n.type === 'TEXT');
                    // Repair layout/rendering against the existing public property, never a sample fallback.
                    const existingSearchValue = search?.type === 'INSTANCE' ? airdataExistingSearchValue(search) : undefined;
                    const searchNeedsFix = Boolean(valText && (valText.textAutoResize !== 'WIDTH_AND_HEIGHT' || valText.characters !== existingSearchValue));
                    let tableInterior = contentWidth;
                    if (populatedTable && populatedTable.type === 'INSTANCE') {
                        let sL = 0, sR = 0;
                        if (populatedTable.strokes && populatedTable.strokes.length > 0) {
                            if ('strokeLeftWeight' in populatedTable && typeof populatedTable.strokeLeftWeight === 'number')
                                sL = populatedTable.strokeLeftWeight;
                            else if ('strokeWeight' in populatedTable && typeof populatedTable.strokeWeight === 'number')
                                sL = populatedTable.strokeWeight;
                            if ('strokeRightWeight' in populatedTable && typeof populatedTable.strokeRightWeight === 'number')
                                sR = populatedTable.strokeRightWeight;
                            else if ('strokeWeight' in populatedTable && typeof populatedTable.strokeWeight === 'number')
                                sR = populatedTable.strokeWeight;
                        }
                        const pL = 'paddingLeft' in populatedTable && typeof populatedTable.paddingLeft === 'number' ? populatedTable.paddingLeft : 0;
                        const pR = 'paddingRight' in populatedTable && typeof populatedTable.paddingRight === 'number' ? populatedTable.paddingRight : 0;
                        tableInterior = populatedTable.width - sL - sR - pL - pR;
                    }
                    const needsLayoutUpdate = searchNeedsFix || Boolean(populatedTable && populatedTable.type === 'INSTANCE' && (Math.abs(populatedTable.width - contentWidth) > 0.5 ||
                        populatedTable.children.some(b => 'children' in b && (b.name === 'Header' || b.name.startsWith('Booking')) && Math.abs(b.children.reduce((s, c) => s + c.width, 0) - tableInterior) > 0.5)));
                    if (needsLayoutUpdate) {
                        // 1. Actions stretch
                        const actions = root.children.find(n => n.name === 'Actions / linked Button');
                        if (actions && 'layoutAlign' in actions)
                            actions.layoutAlign = 'STRETCH';
                        // 2. Filters / search stretch and input value repair
                        if (filters && 'layoutAlign' in filters)
                            filters.layoutAlign = 'STRETCH';
                        if (search && search.type === 'INSTANCE') {
                            search.resize(contentWidth - 344, search.height);
                            search.layoutGrow = 1;
                            if ('layoutAlign' in search)
                                search.layoutAlign = 'STRETCH';
                            if ('layoutSizingHorizontal' in search)
                                search.layoutSizingHorizontal = 'FILL';
                            const targetVal = airdataExistingSearchValue(search);
                            // Do not call setProperties for Value on a reused screen.
                            if (box?.type === 'FRAME') {
                                if ('layoutAlign' in box)
                                    box.layoutAlign = 'STRETCH';
                                if ('layoutSizingHorizontal' in box)
                                    box.layoutSizingHorizontal = 'FILL';
                                if ('primaryAxisAlignItems' in box)
                                    box.primaryAxisAlignItems = 'MIN';
                                if (valText) {
                                    // Restore natural auto-resize so full text is visible with no single-glyph clamping
                                    valText.textAutoResize = 'WIDTH_AND_HEIGHT';
                                    if (valText.characters !== targetVal) {
                                        valText.characters = targetVal;
                                    }
                                }
                            }
                        }
                        // 3. Update tables in place
                        for (let i = 0; i < tableMasters.length; i++) {
                            const tableName = ['Results / populated', 'Results / loading', 'Results / empty'][i];
                            const t = root.children.find(n => n.name === tableName);
                            if (t && t.type === 'INSTANCE') {
                                t.layoutAlign = 'STRETCH';
                                await layoutTable(t, contentWidth, scenario, i === 0, true);
                            }
                        }
                        root.setPluginData('airdataScreenCheckpoint', spec.checkpoint);
                    }
                    continue;
                }
                const root = frame(scenario.title + ' / ' + width, width);
                created.push(root);
                page.appendChild(root);
                root.setPluginData('airdataScreenKey', key);
                root.setPluginData('airdataScreenStatus', 'building');
                root.fills = [paint('Surface / Subtle', root)];
                for (const field of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'])
                    spacing(root, field, 32);
                const contentWidth = width - 64;
                await text(root, scenario.title, true);
                await text(root, scenario.subtitle);
                const filters = frame('Filters / linked components', contentWidth, true);
                root.appendChild(filters);
                filters.layoutAlign = 'STRETCH';
                const search = makeInstance(filters, inputMaster, 'Search / wired Input');
                for (const [name, value] of Object.entries({ LabelText: scenario.searchLabel, Value: scenario.searchValue, HasLabel: true, HasHelperText: false, HasErrorMessage: false }))
                    property(search, name, value);
                search.resize(contentWidth - 344, search.height);
                search.layoutGrow = 1;
                if ('layoutAlign' in search)
                    search.layoutAlign = 'STRETCH';
                if ('layoutSizingHorizontal' in search)
                    search.layoutSizingHorizontal = 'FILL';
                const box = search.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
                if (box?.type === 'FRAME') {
                    if ('layoutAlign' in box)
                        box.layoutAlign = 'STRETCH';
                    if ('layoutSizingHorizontal' in box)
                        box.layoutSizingHorizontal = 'FILL';
                    if ('primaryAxisAlignItems' in box)
                        box.primaryAxisAlignItems = 'MIN';
                    const valText = box.children.find(n => n.type === 'TEXT');
                    if (valText) {
                        valText.textAutoResize = 'WIDTH_AND_HEIGHT';
                    }
                }
                const date = makeInstance(filters, dateMaster, 'Date / v5 DatePicker');
                const dateValue = date.children.find(n => n.name === 'Date value');
                if (!dateValue || dateValue.type !== 'INSTANCE')
                    throw Error('Missing exposed DatePicker Input.');
                property(dateValue, 'LabelText', scenario.dateLabel);
                property(dateValue, 'Value', scenario.dateValue);
                const actions = frame('Actions / linked Button', contentWidth, true);
                root.appendChild(actions);
                actions.layoutAlign = 'STRETCH';
                const primary = makeInstance(actions, buttonMaster, scenario.primaryAction);
                property(primary, 'Label', scenario.primaryAction);
                await text(root, scenario.summary);
                for (let i = 0; i < tableMasters.length; i++) {
                    await text(root, ['Dữ liệu / nội dung dài', 'Trạng thái tải (thiết kế)', 'Không có kết quả (thiết kế)'][i]);
                    const n = makeInstance(root, tableMasters[i], ['Results / populated', 'Results / loading', 'Results / empty'][i]);
                    n.layoutAlign = 'STRETCH';
                    await layoutTable(n, contentWidth, scenario, i === 0);
                }
                await text(root, scenario.limitations);
                root.setPluginData('airdataScreenCheckpoint', spec.checkpoint);
                root.setPluginData('airdataScreenStatus', 'complete');
                await new Promise(resolve => setTimeout(resolve, 0));
                root.x = 0;
                root.y = Math.max(0, ...page.children.filter(n => n !== root).map(n => n.y + n.height)) + 80;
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
    reusedBefore = airdataScreenSnapshot(reusedRoots);
    const postflight = await auditAirdataScreens(api, [...created, ...reusedRoots], airdataScreenSnapshot(protectedRoots) === protectedBefore, airdataScreenSnapshot(reusedRoots) === reusedBefore);
    // Postflight clones must also leave protected masters and reused screens untouched.
    postflight.protectedUnchanged && (postflight.protectedUnchanged = airdataScreenSnapshot(protectedRoots) === protectedBefore);
    postflight.reusedUnchanged && (postflight.reusedUnchanged = airdataScreenSnapshot(reusedRoots) === reusedBefore);
    postflight.passed && (postflight.passed = postflight.protectedUnchanged && postflight.reusedUnchanged);
    if (created.length) {
        page.selection = created;
        api.viewport.scrollAndZoomIntoView(created);
    }
    return { pageId: page.id, screenIds: all, created: created.length, reused: reused.length,
        preflight, postflight,
        evidence: 'Execution context must be recorded: host mocks are not native proof; inspect exported PNGs in a real Figma run',
        productionParity: false, checkpoint: spec.checkpoint };
}
function airdataScreenSnapshot(roots) {
    const nodes = [];
    const walk = (n) => {
        const row = { id: n.id, name: n.name, type: n.type };
        for (const key of ['x', 'y', 'width', 'height', 'fills', 'strokes', 'boundVariables', 'characters', 'fontName', 'fontSize', 'textStyleId',
            'componentPropertyReferences', 'layoutMode', 'layoutAlign', 'layoutGrow',
            'primaryAxisSizingMode', 'counterAxisSizingMode', 'visible', 'opacity', 'clipsContent', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing'])
            if (key in n)
                row[key] = n[key];
        if (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && (!n.parent || n.parent.type !== 'COMPONENT_SET'))) {
            row.componentPropertyDefinitions = n.componentPropertyDefinitions;
        }
        if (n.type === 'INSTANCE') {
            row.componentProperties = n.componentProperties;
        }
        if ('getPluginDataKeys' in n)
            row.pluginData = n.getPluginDataKeys().sort().map(k => [k, n.getPluginData(k)]);
        nodes.push(row);
        if ('children' in n)
            for (const child of n.children)
                walk(child);
    };
    roots.forEach(walk);
    return JSON.stringify(nodes);
}
async function auditAirdataScreens(api, roots, protectedUnchanged, reusedUnchanged) {
    const localVariables = await api.variables.getLocalVariablesAsync();
    const issues = [], screenshots = [];
    const resizeProbes = [];
    const add = (check, n, detail) => issues.push({ check, nodeId: n.id, detail });
    const box = (n) => n.absoluteBoundingBox;
    const intersects = (a, b) => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > .5 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > .5;
    const outside = (a, b) => a.x < b.x - .5 || a.y < b.y - .5 || a.x + a.width > b.x + b.width + .5 || a.y + a.height > b.y + b.height + .5;
    const visible = (n, root) => {
        let current = n;
        while (current && current !== root.parent) {
            if ('visible' in current && !current.visible)
                return false;
            current = current.parent;
        }
        return true;
    };
    const ownPaintNodes = (n) => n.type === 'INSTANCE' || !n.visible ? [] : [n, ...('children' in n ? n.children.flatMap(c => ownPaintNodes(c)) : [])];
    const walk = (n) => [n, ...('children' in n && n.visible ? n.children.flatMap(c => walk(c)) : [])];
    const validateWidth = (root, expected) => {
        if (Math.abs(root.width - expected) > .5)
            add('screen-width', root, `Expected ${expected}, got ${root.width}`);
        for (const n of root.children) {
            if ('width' in n && n.width > expected - 64 + .5)
                add('responsive-width', n, `Content ${n.width} exceeds ${expected - 64}`);
            if (n.type === 'INSTANCE' && n.name.startsWith('Results /')) {
                if (Math.abs(n.width - (expected - 64)) > .5)
                    add('table-stretch', n, `Expected ${expected - 64}, got ${n.width}`);
                let strokeL = 0, strokeR = 0;
                if (n.strokes && n.strokes.length > 0) {
                    if ('strokeLeftWeight' in n && typeof n.strokeLeftWeight === 'number')
                        strokeL = n.strokeLeftWeight;
                    else if ('strokeWeight' in n && typeof n.strokeWeight === 'number')
                        strokeL = n.strokeWeight;
                    if ('strokeRightWeight' in n && typeof n.strokeRightWeight === 'number')
                        strokeR = n.strokeRightWeight;
                    else if ('strokeWeight' in n && typeof n.strokeWeight === 'number')
                        strokeR = n.strokeWeight;
                }
                const padL = 'paddingLeft' in n && typeof n.paddingLeft === 'number' ? n.paddingLeft : 0;
                const padR = 'paddingRight' in n && typeof n.paddingRight === 'number' ? n.paddingRight : 0;
                const tableInterior = n.width - strokeL - strokeR - padL - padR;
                for (const band of n.children)
                    if ('children' in band && (band.name === 'Header' || band.name.startsWith('Booking'))) {
                        const sum = band.children.reduce((s, c) => s + c.width, 0);
                        const targetWidth = 'width' in band && Math.abs(band.width - tableInterior) <= 0.5 ? band.width : tableInterior;
                        if (Math.abs(sum - targetWidth) > .5)
                            add('column-widths', band, `${sum} does not fill table interior ${targetWidth} (outer: ${n.width})`);
                    }
            }
        }
    };
    for (const root of roots) {
        const expected = Number(root.getPluginData('airdataScreenKey').split(':')[1]);
        validateWidth(root, expected);
        const nodes = walk(root), rb = box(root);
        // Read-only paint checks on composer surfaces/text, excluding INSTANCE trees.
        for (const n of ownPaintNodes(root))
            for (const field of ['fills', 'strokes']) {
                if (!(field in n))
                    continue;
                const paints = n[field];
                if (!Array.isArray(paints))
                    continue;
                for (const paint of paints)
                    if (paint.type === 'SOLID' && paint.boundVariables?.color) {
                        const variable = localVariables.find(v => v.id === paint.boundVariables.color.id);
                        if (!variable) {
                            add('paint-alias', n, 'Unresolved ' + field + ' alias');
                            continue;
                        }
                        const resolved = variable.resolveForConsumer(n), value = resolved.value;
                        if (resolved.resolvedType !== 'COLOR' || !value || typeof value !== 'object' || !('r' in value))
                            add('paint-alias', n, 'Non-color ' + variable.name);
                        else if (Math.max(...['r', 'g', 'b'].map(c => Math.abs(paint.color[c] - value[c]))) > 1 / 510)
                            add('paint-fallback', n, field + ' differs from resolved color; no repair applied');
                    }
            }
        if (!rb || rb.width <= 0 || rb.height <= 0)
            add('geometry-unavailable', root, 'Native screen bounds missing');
        for (const n of nodes) {
            if (!visible(n, root))
                continue;
            const rect = box(n);
            if (!rect) {
                add('geometry-unavailable', n, 'Native bounds missing');
                continue;
            }
            if (rb && n !== root && outside(rect, rb))
                add('screen-overflow', n, 'Visible content outside screen');
            let parent = n.parent;
            while (parent && parent !== root.parent) {
                if ('clipsContent' in parent && parent.clipsContent && 'absoluteBoundingBox' in parent) {
                    const pb = parent.absoluteBoundingBox;
                    if (pb && outside(rect, pb))
                        add('clipping', n, 'Clipped by ' + parent.id);
                }
                parent = parent.parent;
            }
            if (n.type === 'INSTANCE') {
                const master = await n.getMainComponentAsync();
                if (!master)
                    add('mainComponent', n, 'Missing linked master');
                const expectedMain = n.getPluginData('airdataExpectedMain');
                if (master && expectedMain && master.id !== expectedMain)
                    add('mainComponent', n, 'Changed master: ' + master.id);
            }
            if (n.type === 'TEXT') {
                const parentBox = n.parent && 'absoluteBoundingBox' in n.parent ? n.parent.absoluteBoundingBox : null;
                if (parentBox && outside(rect, parentBox))
                    add('text-overflow', n, 'Text exceeds its containing layer');
                if (!n.textStyleId || n.textStyleId === api.mixed)
                    add('text-style', n, 'Missing/mixed Airdata text style');
                for (const seg of n.getStyledTextSegments(['fontName']))
                    if (seg.fontName.family !== 'Airdata UI')
                        add('font', n, seg.fontName.family);
                if (n.hasMissingFont)
                    add('font', n, 'Missing installed font');
                // HEIGHT wrapping is used on new cells; no truncation is accepted as long-text proof.
                if (n.textTruncation === 'ENDING')
                    add('text-truncation', n, 'Ellipsis requires visual review');
            }
        }
        // Direct stacked siblings must not overlap. Nested icon/text compositions are intentional.
        for (const container of [root, ...root.children.filter((n) => n.type === 'FRAME' && ['Filters / linked components', 'Actions / linked Button'].includes(n.name))]) {
            const children = container.children.filter(n => n.visible);
            for (let i = 0; i < children.length; i++)
                for (let j = i + 1; j < children.length; j++) {
                    const a = box(children[i]), b = box(children[j]);
                    if (a && b && intersects(a, b))
                        add('sibling-overlap', children[j], children[i].id);
                }
        }
        // This mutates only a disposable clone; actual screen overrides are never resized/reset.
        let probe;
        const targetWidth = expected === 1440 ? 1024 : 1440;
        try {
            probe = root.clone();
            probe.name = 'Temporary / resize QA';
            probe.visible = false;
            probe.resize(targetWidth, probe.height);
            await new Promise(resolve => setTimeout(resolve, 0));
            const count = issues.length;
            validateWidth(probe, targetWidth);
            if (issues.length > count) {
                const probeIssues = issues.slice(count).map(i => `${i.check}: ${i.detail}`).join('; ');
                add('resize-probe', root, `Native resize to ${targetWidth} requires review: ${probeIssues}`);
            }
        }
        catch (error) {
            add('resize-probe', root, String(error));
        }
        finally {
            if (probe && !probe.removed)
                probe.remove();
            resizeProbes.push({ screenId: root.id, targetWidth, removed: !probe || probe.removed });
        }
        try {
            const png = await root.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } });
            if (png.length < 8 || png[0] !== 137 || png[1] !== 80 || png[2] !== 78 || png[3] !== 71)
                throw Error('PNG export did not return PNG bytes');
            screenshots.push({ nodeId: root.id, name: root.name, pngBase64: api.base64Encode(png) });
        }
        catch (error) {
            add('screenshot-export', root, String(error));
        }
    }
    for (let i = 0; i < roots.length; i++)
        for (let j = i + 1; j < roots.length; j++) {
            const a = box(roots[i]), b = box(roots[j]);
            if (a && b && intersects(a, b))
                add('screen-overlap', roots[j], roots[i].id);
        }
    if (!protectedUnchanged && roots[0])
        add('protected-sources', roots[0], 'Protected master snapshot changed');
    if (!reusedUnchanged && roots[0])
        add('preservation', roots[0], 'Reused screen snapshot changed');
    return { scope: 'screen geometry, clipping, text, linkage, disposable resize, PNG exports; not full library QA',
        executed: true, passed: issues.length === 0, issues, screenshots, resizeProbes,
        protectedUnchanged, reusedUnchanged, visualReview: 'pending-human-or-capable-agent-inspection-of-exported-PNGs' };
}
/* Append this action to the hosted builder without replacing its existing actions. */
function installAirdataScreenAction(api, spec) {
    const previous = api.ui.onmessage;
    let busy = false;
    api.ui.onmessage = async (message, props) => {
        if (message.type !== 'COMPOSE_SCREENS') {
            if (previous)
                await previous(message, props);
            return;
        }
        if (busy)
            return;
        busy = true;
        try {
            api.ui.postMessage({ type: 'PROGRESS', action: 'COMPOSE_SCREENS', phase: 'read-only-preflight' });
            const result = await composeAirdataScreens(api, spec);
            api.ui.postMessage({ type: 'RESULT', action: 'COMPOSE_SCREENS', ...result });
        }
        catch (error) {
            api.ui.postMessage({ type: 'ERROR', action: 'COMPOSE_SCREENS', message: String(error) });
        }
        finally {
            busy = false;
        }
    };
}

const AIRDATA_SCREEN_SPEC = {"schemaVersion":1,"fileKey":"MMpjP9AnveDuv43uqRxMsQ","checkpoint":"f722891ff31aab1b53c4e5b8ddacff621f6df90e","widths":[1440,1024],"screens":[{"key":"booking","title":"Quản lý đặt chỗ & vé máy bay","subtitle":"Airdata · Điều hành vé · Dữ liệu mẫu, không kết nối hệ thống đặt chỗ","searchLabel":"Mã đặt chỗ / hành khách","searchValue":"AD26HN · Nguyễn Thị Minh Anh","dateLabel":"Ngày khởi hành","dateValue":"06/11/2026","primaryAction":"Tạo đặt chỗ","summary":"4 đặt chỗ · 2 đã xuất vé · 1 chờ xuất vé · 1 đã hủy","headers":["Mã đặt chỗ","Hành khách / hành trình","Khởi hành","Trạng thái","Tổng tiền"],"rows":[["AD26HN","Nguyễn Thị Minh Anh · HAN → SGN · VN 216","06/11 · 08:30","Đã xuất vé","2.450.000 ₫"],["AD26DN","Trần Hoàng Long · HAN → DAD · VJ 503","06/11 · 09:15","Đã xuất vé","1.280.000 ₫"],["AD26PQ","Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · HAN → PQC · QH 203","06/11 · 10:45","Chờ xuất vé","1.950.000 ₫"],["AD26CX","Lê Quốc Bảo · SGN → CXR · VN 725","06/11 · 12:10","Đã hủy","1.650.000 ₫"]],"limitations":"Tìm kiếm, lọc, xuất vé, sắp xếp và phân trang là thiết kế; chưa có API đặt chỗ. Calendar chỉ mở/đóng theo prototype v5.","disabledRows":[3]},{"key":"accounting","title":"Quản lý hóa đơn & kế toán","subtitle":"Airdata · Công nợ khách hàng · Dữ liệu mẫu, không phát hành hóa đơn thật","searchLabel":"Số hóa đơn / khách hàng","searchValue":"HD-2026 · Công ty Du lịch Hàng không","dateLabel":"Ngày hạch toán","dateValue":"06/11/2026","primaryAction":"Lập hóa đơn","summary":"4 hóa đơn · Đã thu 3.730.000 ₫ · Còn phải thu 3.600.000 ₫","headers":["Số hóa đơn","Khách hàng / diễn giải","Hạn thanh toán","Trạng thái","Còn phải thu"],"rows":[["HD-00126","Công ty Du lịch Hàng không · Vé AD26HN","06/11/2026","Đã thanh toán","0 ₫"],["HD-00127","Trần Hoàng Long · Vé AD26DN","08/11/2026","Đã thanh toán","0 ₫"],["HD-00128","Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · Đoàn khách tháng 11","05/11/2026","Quá hạn","1.950.000 ₫"],["HD-00129","Công ty Vận tải Quốc tế · Đối soát vé & phí dịch vụ","12/11/2026","Chưa thanh toán","1.650.000 ₫"]],"limitations":"Lập hóa đơn, thu tiền, đối soát, tính thuế và xuất dữ liệu là thiết kế; chưa có engine kế toán hoặc tích hợp hóa đơn điện tử.","disabledRows":[]}]};
figma.showUI(__html__, { width: 460, height: 420 });
installAirdataScreenAction(figma,AIRDATA_SCREEN_SPEC);
