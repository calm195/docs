(() => {
  'use strict'

  function start() {
    const byId = id => document.getElementById(id)
    const title = byId('title-input')
    const body = byId('body-input')
    const tagRow = byId('draft-tags')
    const detailTags = byId('detail-tags')
    const tip = byId('draft-tip')
    const fields = [title, body]
    const previous = new Map()
    const composing = new WeakSet()
    const deferredBlur = new WeakSet()
    const tags = []
    let active = null
    let serial = 0

    const letters = /^[\p{L}\p{N}_]*/u
    const keyOf = name => name.normalize('NFKC').replace(/[A-Z]/g, letter => letter.toLowerCase())
    const lengthOf = text => Array.from(text).length
    const node = (type, cls, text) => {
      const result = document.createElement(type)
      if (cls) result.className = cls
      if (text !== undefined) result.textContent = text
      return result
    }
    function tell(text) {
      tip.textContent = text
    }
    function paintDetail() {
      byId('detail-title').textContent = title.value
      byId('detail-body').textContent = body.value
      detailTags.replaceChildren(...tags.map(t => node('span', 'detail-tag', t.mark + t.name)))
      detailTags.hidden = tags.length === 0
    }
    function addTag(mark, name, original) {
      const key = keyOf(name)
      const existing = tags.find(tag => tag.key === key && tag !== original)
      if (existing) {
        if (original) tags.splice(tags.indexOf(original), 1)
        return { tag: existing, message: '同名话题已合并，保留 ' + existing.mark + existing.name }
      }
      if (original) {
        Object.assign(original, { mark, name, key })
        return { tag: original, message: '话题已改为 ' + mark + name }
      }
      const tag = { id: ++serial, mark, name, key }
      tags.push(tag)
      return { tag, message: '已添加 ' + mark + name }
    }
    // 只处理本次新插入的文字，光标后的原句不会被并入标签。
    function splitInput(text, finishLast) {
      const result = { clean: '', pending: null, message: '' }
      let last = 0
      let previousTag = false
      for (const match of text.matchAll(/([#＃])([\p{L}\p{N}_]*)/gu)) {
        const [raw, mark, name] = match
        const end = match.index + raw.length
        const gap = text.slice(last, match.index)
        const valid = !!name && lengthOf(name) <= 20
        if (!(previousTag && valid && /^[ \t　、]*$/u.test(gap))) result.clean += gap
        if (!finishLast && end === text.length) result.pending = { mark, name }
        else if (!name || lengthOf(name) > 20) {
          result.clean += raw
          if (name) result.message = '超过 20 个字符的话题已保留为普通文字。'
        } else result.message = addTag(mark, name).message
        previousTag = valid
        last = end
      }
      result.clean += text.slice(last)
      return result
    }
    function replace(field, from, to, text) {
      const inserted = field === title ? text.replace(/[\r\n]/g, '') : text.replace(/\r\n?/g, '\n')
      field.setRangeText(inserted, from, to, 'end')
      previous.set(field, field.value)
      return from + inserted.length
    }
    function focusField(field, position) {
      field.focus({ preventScroll: true })
      field.setSelectionRange(position, position)
    }
    function tagButton(tag) {
      return tagRow.querySelector('[data-edit-id="' + tag.id + '"]')
    }
    function paintTags() {
      const children = tags.map(tag => {
        if (active?.original === tag) return active.row
        const chip = node('span', 'draft-tag')
        const edit = node('button', 'tag-edit', tag.mark + tag.name)
        edit.type = 'button'
        edit.dataset.editId = String(tag.id)
        edit.setAttribute('aria-label', '修改话题 ' + tag.mark + tag.name)
        edit.addEventListener('click', () => {
          finishOnBlur()
          begin({ mark: tag.mark, name: tag.name, original: tag })
        })
        const remove = node('button', 'tag-remove', '×')
        remove.type = 'button'
        remove.setAttribute('aria-label', '删除话题 ' + tag.mark + tag.name)
        remove.addEventListener('click', () => {
          finishOnBlur()
          const index = tags.indexOf(tag)
          if (index < 0) return
          tags.splice(index, 1)
          paintTags()
          paintDetail()
          tell('已删除 ' + tag.mark + tag.name)
          if (tags.length) tagButton(tags[Math.min(index, tags.length - 1)])?.focus({ preventScroll: true })
          else body.focus({ preventScroll: true })
        })
        chip.append(edit, remove)
        return chip
      })
      if (active && !active.original) children.push(active.row)
      tagRow.replaceChildren(...children)
    }
    function apply(field, from, to, text, finishLast, refocus) {
      const result = splitInput(text, finishLast)
      const position = replace(field, from, to, result.clean)
      if (result.pending) {
        begin({ ...result.pending, field, position })
      } else {
        paintTags()
        if (result.message) tell(result.message)
        if (refocus) focusField(field, position)
      }
      paintDetail()
    }
    function end(edit, name, tail, refocus, pasted = false) {
      if (edit !== active) return
      active = null
      let tag = edit.original
      let literal = ''
      let message = tag ? '保留原话题。' : '已取消空话题。'
      if (lengthOf(name) > 20) {
        if (edit.field) literal = edit.mark + name
        message = edit.field ? '超过 20 个字符，已保留为普通文字。' : '名称超过 20 个字符，保留原话题。'
      } else if (name) {
        const saved = addTag(edit.mark, name, edit.original)
        tag = saved.tag
        message = saved.message
      }
      tell(message)
      if (edit.field) {
        const position = literal ? replace(edit.field, edit.position, edit.position, literal) : edit.position
        if (name && !literal) {
          // 单独键入的空格、顿号用于完成话题。粘贴时只去除话题之间的这些分隔符。
          if (!pasted) tail = tail.replace(/^[ \t　、]/u, '')
          else tail = tail.replace(/^[ \t　、]+(?=[#＃][\p{L}\p{N}_]{1,20}(?![\p{L}\p{N}_]))/u, '')
        }
        if (tail) {
          apply(edit.field, position, position, tail, pasted, refocus)
          return
        }
        if (refocus) focusField(edit.field, position)
      }
      paintTags()
      paintDetail()
      if (refocus && tag && edit.original) tagButton(tag)?.focus({ preventScroll: true })
    }
    function cancel(edit) {
      if (edit !== active) return
      active = null
      paintTags()
      paintDetail()
      tell(edit.original ? '已取消改名。' : '已取消输入话题。')
      if (edit.field) focusField(edit.field, edit.position)
      else tagButton(edit.original)?.focus({ preventScroll: true })
    }
    function readActive(edit, finish, refocus, pasted = false) {
      if (!edit || active !== edit || composing.has(edit.input)) return
      let value = edit.input.value
      // 在标签框中粘贴完整写法或重新输入井号时，不会额外创建一枚空标签。
      const prefix = value.match(/^[#＃]+/u)
      if (prefix) {
        edit.mark = prefix[0].slice(-1)
        edit.prefix.textContent = edit.mark
        const at = edit.input.selectionStart ?? value.length
        value = value.slice(prefix[0].length)
        edit.input.value = value
        const position = Math.max(0, at - prefix[0].length)
        edit.input.setSelectionRange(position, position)
      }
      const name = letters.exec(value)[0]
      const tail = value.slice(name.length)
      if (tail || finish) end(edit, name, tail, refocus, pasted)
      else {
        const invalid = lengthOf(name) > 20
        edit.input.setAttribute('aria-invalid', String(invalid))
        if (invalid) tell('话题名称最多 20 个字符，可继续修改。')
        else if (tip.textContent.startsWith('话题名称最多')) tell('')
      }
    }
    function finishOnBlur() {
      if (active && !composing.has(active.input)) readActive(active, true, false)
    }
    function begin({ mark, name, field = null, position = 0, original = null }) {
      const row = node('span', 'draft-tag active-tag')
      const prefix = node('span', 'tag-prefix', mark)
      prefix.setAttribute('aria-hidden', 'true')
      const input = node('input', 'tag-input')
      input.type = 'text'
      input.enterKeyHint = 'done'
      input.autocomplete = 'off'
      input.spellcheck = false
      input.setAttribute('aria-label', original ? '修改话题名称' : '输入话题名称')
      input.setAttribute('aria-describedby', 'draft-tip')
      input.placeholder = '话题名称'
      input.value = name
      const edit = { mark, original, field, position, row, prefix, input }
      active = edit
      const done = node('button', 'tag-done', '完成')
      done.type = 'button'
      done.setAttribute('aria-label', '确认话题名称')
      done.addEventListener('pointerdown', event => event.preventDefault())
      done.addEventListener('click', () => readActive(edit, true, true))
      done.addEventListener('blur', () => setTimeout(() => {
        if (active === edit && !row.contains(document.activeElement)) readActive(edit, true, false)
      }, 0))
      row.append(prefix, input, done)
      paintTags()
      tell(original ? '输入新名称，按回车确认，Esc 取消。' : '正在输入话题，空格或标点确认。')
      if (lengthOf(name) > 20) {
        input.setAttribute('aria-invalid', 'true')
        tell('话题名称最多 20 个字符，可继续修改。')
      }
      input.focus({ preventScroll: true })
      if (original) input.select()
      else input.setSelectionRange(name.length, name.length)
      input.addEventListener('compositionstart', () => composing.add(input))
      input.addEventListener('compositionend', () => {
        composing.delete(input)
        const blurred = deferredBlur.delete(input)
        readActive(edit, blurred, !blurred)
      })
      input.addEventListener('input', event => {
        if (!event.isComposing) readActive(edit, event.inputType === 'insertFromPaste', true, event.inputType === 'insertFromPaste')
      })
      input.addEventListener('paste', event => {
        if (composing.has(input) || !event.clipboardData) return
        const text = event.clipboardData.getData('text/plain')
        if (!text) return
        event.preventDefault()
        const from = input.selectionStart ?? input.value.length
        const to = input.selectionEnd ?? from
        // 原生单行 input 会吞换行，先把粘贴数据按原文分段。
        const inserted = input.value.slice(0, from) + text + input.value.slice(to)
        const prefixed = inserted.match(/^([#＃])?([\p{L}\p{N}_]*)/u)
        if (prefixed[1]) edit.mark = prefixed[1]
        end(edit, prefixed[2], inserted.slice(prefixed[0].length), true, true)
      })
      input.addEventListener('keydown', event => {
        if (event.isComposing || composing.has(input) || event.keyCode === 229) return
        if (event.key === 'Escape' || (event.key === 'Backspace' && !input.value)) {
          event.preventDefault()
          cancel(edit)
        } else if (event.key === 'Enter') {
          event.preventDefault()
          end(edit, input.value, field === body ? '\n' : '', true)
        }
      })
      input.addEventListener('blur', () => {
        if (composing.has(input)) deferredBlur.add(input)
        else setTimeout(() => {
          if (active === edit && !row.contains(document.activeElement)) readActive(edit, true, false)
        }, 0)
      })
    }
    function processField(field, pasted = false) {
      const old = previous.get(field) ?? ''
      const value = field.value
      if (old === value) return
      let from = 0
      while (from < old.length && from < value.length && old[from] === value[from]) from++
      let oldEnd = old.length, newEnd = value.length
      while (oldEnd > from && newEnd > from && old[oldEnd - 1] === value[newEnd - 1]) {
        oldEnd--
        newEnd--
      }
      const inserted = value.slice(from, newEnd)
      if (/[#＃]/u.test(inserted)) {
        finishOnBlur()
        apply(field, from, newEnd, inserted, pasted || document.activeElement !== field, false)
      } else {
        previous.set(field, value)
        paintDetail()
      }
    }
    for (const field of fields) {
      field.addEventListener('compositionstart', () => composing.add(field))
      field.addEventListener('compositionend', () => {
        composing.delete(field)
        processField(field)
      })
      field.addEventListener('input', event => {
        if (!event.isComposing && !composing.has(field)) processField(field, event.inputType === 'insertFromPaste')
      })
      field.addEventListener('paste', event => {
        if (composing.has(field) || !event.clipboardData) return
        const text = event.clipboardData.getData('text/plain')
        if (!text) return
        event.preventDefault()
        finishOnBlur()
        apply(field, field.selectionStart, field.selectionEnd, text, true, true)
      })
      field.addEventListener('blur', () => {
        if (!composing.has(field)) processField(field, true)
      })
    }
    function reset() {
      active = null
      tags.length = 0
      title.value = '一起去图书馆自习'
      body.value = splitInput('这周想和同学一起去图书馆自习，有人想一起吗？#校园联调#测试', true).clean
      for (const field of fields) previous.set(field, field.value)
      paintTags()
      paintDetail()
      tell('')
    }
    byId('reset-demo').addEventListener('click', reset)
    reset()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true })
  else start()
})()
