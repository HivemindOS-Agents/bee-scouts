// Browser port of 1071's MIT-licensed x-tracking-stripper.
const xHosts = new Set(["x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"]);
const trackingNames = new Set(["s", "t", "ref_src", "ref_url"]);

function quoteParameter(part) {
  return encodeURIComponent(part).replace(/[!'()*]/g, character =>
    "%" + character.charCodeAt(0).toString(16).toUpperCase());
}

function cleanLink(link) {
  const address = link.split("#", 1)[0];
  const question = address.indexOf("?");
  if (question < 0) return link;

  // Keep the submitted spelling of the path, hostname and port.
  const base = address.slice(0, question);
  const parts = base.match(/^(?:([A-Za-z][A-Za-z0-9+.-]*):)?(.*)$/s);
  const path = parts[2];
  const authority = path.startsWith("//") ? path.slice(2).split("/", 1)[0] : path.split("/", 1)[0];
  const hostname = authority.slice(authority.lastIndexOf("@") + 1).split(":", 1)[0];
  if (!xHosts.has(hostname.toLowerCase())) return link;

  const keep = [];
  let removed = false;
  // Leading '&' lets a literal second '?' remain part of a parameter name.
  for (const [name, value] of new URLSearchParams("&" + address.slice(question + 1))) {
    const lower = name.toLowerCase();
    if (lower.startsWith("utm_") || trackingNames.has(lower)) {
      removed = true;
    } else {
      keep.push(quoteParameter(name) + "=" + quoteParameter(value));
    }
  }
  if (!removed) return link;
  const fragment = link.slice(address.length + 1);
  const scheme = parts[1] ? parts[1].toLowerCase() + ":" : "";
  return scheme + path + (keep.length ? "?" + keep.join("&") : "") + (fragment ? "#" + fragment : "");
}

const form = document.querySelector("#cleaner");
const input = document.querySelector("#links");
const result = document.querySelector("#cleaned");
const results = document.querySelector("#results");
const statusLine = document.querySelector("#status");
form.addEventListener("submit", event => {
  event.preventDefault();
  const lines = input.value.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/);
  if (lines.at(-1) === "") lines.pop();
  let changed = 0;
  result.value = lines.map(line => {
    if (!line.trim()) return line;
    const link = line.trim();
    const cleaned = cleanLink(link);
    if (cleaned !== link) changed++;
    return cleaned;
  }).join("\n") + "\n";
  results.hidden = false;
  statusLine.textContent = changed === 0 ? "No tracking parameters found." :
    "Removed tracking from " + changed + (changed === 1 ? " link." : " links.");
});
input.addEventListener("input", () => { results.hidden = true; statusLine.textContent = ""; });
document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    statusLine.textContent = "Copied.";
  } catch {
    result.focus();
    result.select();
    statusLine.textContent = "Clean links selected. Use your device’s Copy command.";
  }
});
// MIT License
//
// Copyright (c) 2026 HivemindOS
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
