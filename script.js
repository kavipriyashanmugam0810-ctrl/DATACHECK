
// Theme preference: remember the user's choice in this browser.
const themeButton = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  themeIcon.textContent = dark ? "☀" : "☾";
  themeLabel.textContent = dark ? "Day mode" : "Dark mode";
  themeButton.setAttribute("aria-label", dark ? "Switch to day theme" : "Switch to dark theme");
}
let savedTheme = "day";
try { savedTheme = localStorage.getItem("datacheck-theme") || "day"; } catch (_) {}
applyTheme(savedTheme);
themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "day" : "dark";
  applyTheme(next);
  try { localStorage.setItem("datacheck-theme", next); } catch (_) {}
});

const fileInput = document.getElementById("file");
const drop = document.getElementById("drop");
const fileName = document.getElementById("file-name");
const message = document.getElementById("message");
let issues = [];
let currentRows = [];

function setFile(file) {
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  if (!["csv", "xlsx"].includes(ext)) { message.textContent = "Please select a CSV or XLSX file."; fileInput.value = ""; return; }
  if (file.size > 20 * 1024 * 1024) { message.textContent = "The file is larger than 20 MB."; fileInput.value = ""; return; }
  fileName.textContent = `Selected: ${file.name}`;
  message.textContent = "";
}
fileInput.addEventListener("change", () => setFile(fileInput.files[0]));
["dragenter","dragover"].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add("drag"); }));
["dragleave","drop"].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove("drag"); }));
drop.addEventListener("drop", ev => {
  const f = ev.dataTransfer.files[0]; if (!f) return;
  try { const dt = new DataTransfer(); dt.items.add(f); fileInput.files = dt.files; } catch (_) {}
  setFile(f);
});

function missing(v) { return v === null || v === undefined || String(v).trim() === ""; }
function columnKind(name) {
  const n = String(name).toLowerCase();
  if (n.includes("email") || n.includes("e-mail")) return "email";
  if (["phone","mobile","telephone","contact number","tel"].some(x => n.includes(x))) return "phone";
  if (["date","dob","birth"].some(x => n.includes(x))) return "date";
  return "";
}
function validDate(v) {
  if (v instanceof Date && !isNaN(v)) return true;
  const s = String(v).trim();
  return !isNaN(Date.parse(s)) || /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(s);
}
function addIssue(row, col, type, value, detail) { issues.push({row, column:col, type, value:String(value ?? ""), detail}); }

function validate(rows, columns, selected) {
  issues = [];
  const seenRows = new Set();
  const seenValues = {};
  selected.forEach(c => seenValues[c] = new Set());

  rows.forEach((record, i) => {
    const rowNum = i + 2;
    const rowKey = JSON.stringify(columns.map(c => record[c] ?? ""));
    if (seenRows.has(rowKey)) addIssue(rowNum, "(entire row)", "Duplicate row", "", "This row duplicates an earlier record.");
    else seenRows.add(rowKey);

    selected.forEach(c => {
      const v = record[c];
      if (!missing(v)) {
        const key = String(v).trim();
        if (seenValues[c].has(key)) addIssue(rowNum, c, "Duplicate value", v, "Value appears earlier in this column.");
        else seenValues[c].add(key);
      }
    });

    columns.forEach(c => {
      const v = record[c];
      if (missing(v)) { addIssue(rowNum, c, "Missing value", "", "Cell is empty or contains only whitespace."); return; }
      const kind = columnKind(c), s = String(v).trim();
      if (kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) addIssue(rowNum,c,"Invalid email",s,"Email does not match a common format.");
      if (kind === "phone" && !/^\+?[0-9][0-9\s().-]{6,19}$/.test(s)) addIssue(rowNum,c,"Invalid phone",s,"Phone number format looks unusual.");
      if (kind === "date" && !validDate(v)) addIssue(rowNum,c,"Invalid date",s,"Date could not be interpreted.");
    });
  });
  return issues;
}
function csvRows(text) {
  const rows=[]; let row=[], cell="", quoted=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i], next=text[i+1];
    if(ch === '"' && quoted && next === '"'){cell+='"';i++;}
    else if(ch === '"'){quoted=!quoted;}
    else if(ch === ',' && !quoted){row.push(cell);cell="";}
    else if((ch === '\n' || ch === '\r') && !quoted){if(ch==='\r'&&next==='\n')i++;row.push(cell);rows.push(row);row=[];cell="";}
    else cell+=ch;
  }
  row.push(cell); if(row.some(x=>x!=="")) rows.push(row);
  return rows;
}
async function readFile(file) {
  const ext=file.name.split(".").pop().toLowerCase();
  if(ext==="csv"){
    const text=await file.text(); const raw=csvRows(text);
    if(!raw.length) throw new Error("The CSV file is empty.");
    const headers=raw[0].map(x=>x.trim());
    return {headers, rows:raw.slice(1).filter(r=>r.some(x=>x.trim()!=="")).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??""])))};
  }
  if(!window.XLSX) throw new Error("Excel reader did not load. Check your internet connection and try again.");
  const buffer=await file.arrayBuffer();
  const book=XLSX.read(buffer,{type:"array",cellDates:true});
  const sheet=book.Sheets[book.SheetNames[0]];
  const raw=XLSX.utils.sheet_to_json(sheet,{defval:"",raw:true});
  if(!raw.length) throw new Error("The Excel sheet is empty or has no header row.");
  return {headers:Object.keys(raw[0]),rows:raw};
}
function render() {
  const counts={}; issues.forEach(x=>counts[x.type]=(counts[x.type]||0)+1);
  document.getElementById("metrics").hidden=false;
  document.getElementById("results").hidden=false;
  document.getElementById("records").textContent=currentRows.length.toLocaleString();
  document.getElementById("duplicates").textContent=((counts["Duplicate row"]||0)+(counts["Duplicate value"]||0)).toLocaleString();
  document.getElementById("missing").textContent=(counts["Missing value"]||0).toLocaleString();
  document.getElementById("invalid").textContent=((counts["Invalid email"]||0)+(counts["Invalid date"]||0)+(counts["Invalid phone"]||0)).toLocaleString();
  document.getElementById("issue-count").textContent=`${issues.length} issue(s) found`;
  const body=document.getElementById("issue-rows"); body.innerHTML="";
  issues.slice(0,5000).forEach(x=>{
    const tr=document.createElement("tr");
    [x.row,x.column,x.type,x.value||"—",x.detail].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===2)td.innerHTML=""; if(i===2){const tag=document.createElement("span");tag.className="issue";tag.textContent=v;td.append(tag);}tr.append(td);});
    body.append(tr);
  });
  document.getElementById("no-issues").hidden=issues.length!==0;
  document.getElementById("guidance").textContent=issues.length
    ? "Review the flagged rows. Fill required blank cells, correct email/phone/date formats, and check repeated values before changing source records. These are suggestions; verify every correction against your original data."
    : "No issues were found by the checks available in this version. Review your business rules as well, because automated checks cannot verify every type of data quality.";
}
document.getElementById("run").addEventListener("click",async()=>{
  const file=fileInput.files[0]; if(!file){message.textContent="Please choose a file first.";return;}
  const btn=document.getElementById("run"); btn.disabled=true; btn.textContent="Checking…"; message.textContent="";
  try{
    const data=await readFile(file);
    if(data.rows.length>100000) throw new Error("This version supports up to 100,000 records.");
    currentRows=data.rows;
    const selected=document.getElementById("unique-cols").value.split(",").map(x=>x.trim()).filter(Boolean);
    const unknown=selected.filter(c=>!data.headers.includes(c));
    if(unknown.length) throw new Error("Column not found: "+unknown.join(", ")+". Enter exact column header names.");
    validate(data.rows,data.headers,selected); render();
  }catch(e){message.textContent=e.message||"Could not read this file.";}
  finally{btn.disabled=false;btn.textContent="Run validation →";}
});
function downloadBlob(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href);}
function csvEscape(v){return '"'+String(v??"").replace(/"/g,'""')+'"';}
document.getElementById("csv-report").addEventListener("click",()=>{
  const rows=[["row","column","type","value","detail"],...issues.map(x=>[x.row,x.column,x.type,x.value,x.detail])];
  downloadBlob(new Blob(["\ufeff"+rows.map(r=>r.map(csvEscape).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),"datacheck-report.csv");
});
document.getElementById("excel-report").addEventListener("click",()=>{
  if(!window.XLSX){message.textContent="Excel export needs an internet connection.";return;}
  const data=[["Row","Column","Issue","Value","Detail"],...issues.map(x=>[x.row,x.column,x.type,x.value,x.detail])];
  const sheet=XLSX.utils.aoa_to_sheet(data), book=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book,sheet,"Validation Report"); XLSX.writeFile(book,"datacheck-report.xlsx");
});
