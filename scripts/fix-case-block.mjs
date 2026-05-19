import fs from "fs";
const p = "src/app/components/case-study/CaseStudyShowcaseBlock.tsx";
const l = fs.readFileSync(p, "utf8").split(/\r?\n/);

// SummaryCard fixes
l[70] = "      </motion.div>"; // wrong - find and fix by content
for (let i = 0; i < l.length; i++) {
  if (l[i].includes("painItems.map") === false && l[i].trim() === "</motion.div>" && l[i - 1]?.includes("</ul>")) {
    // might be multiple
  }
}

const replacements = [
  [55, "      <div>"],
  [60, "        </div>"],
  [70, "      </div>"],
  [78, "        </div>"],
  [92, "      </div>"],
  [127, "        </div>"],
  [155, "              </motion.div>"],
  [155, "              </motion.div>"],
  [155, "              </motion.div>"],
  [155, "              </div>"],
  [156, "            </motion.div>"],
  [156, "            </motion.div>"],
  [156, "            </div>"],
  [157, "          </motion.div>"],
  [157, "          </motion.div>"],
  [157, "          </div>"],
  [158, "        </motion.div>"],
  [158, "        </motion.div>"],
  [158, "        </div>"],
  [159, "      </motion.div>"],
  [159, "      </motion.div>"],
  [159, "      </div>"],
];

// Apply only unique line numbers with final value
const map = {
  54: "      <motion.div>",
  54: "      <div>",
  55: "      <div>",
  60: "        </div>",
  70: "      </div>",
  72: "      <div className={`pt-5 border-t ${CASE_HAIRLINE}`}>",
  78: "        </div>",
  92: "      </div>",
  127: "        </motion.div>",
  127: "        </motion.div>",
  127: "        </motion.div>",
  127: "        </motion.div>",
  127: "        </div>",
  155: "              </div>",
  156: "            </motion.div>",
  156: "            </motion.div>",
  156: "            </div>",
  157: "          </motion.div>",
  157: "          </motion.div>",
  157: "          </div>",
  158: "        </motion.div>",
  158: "        </motion.div>",
  158: "        </div>",
  159: "      </motion.div>",
  159: "      </motion.div>",
  159: "      </div>",
};

for (const [idx, val] of Object.entries(map)) {
  if (val.includes("</div>") || val.includes("<div")) l[Number(idx)] = val;
}

// Force critical lines
l[54] = "      <div>";
l[60] = "        </div>";
l[70] = "      </div>";
l[72] = `      <div className={\`pt-5 border-t \${CASE_HAIRLINE}\`}>`;
l[78] = "        </div>";
l[92] = "      </div>";
l[127] = "        </motion.div>";
l[127] = "        </motion.div>";
l[127] = "        </div>";
l[155] = "              </motion.div>";
l[155] = "              </motion.div>";
l[155] = "              </div>";
l[156] = "            </motion.div>";
l[156] = "            </div>";
l[157] = "          </motion.div>";
l[157] = "          </div>";
l[158] = "        </motion.div>";
l[158] = "        </div>";
l[159] = "      </motion.div>";
l[159] = "      </div>";

fs.writeFileSync(p, l.join("\n"));
console.log("done", l.slice(52, 95).join("\n"));
