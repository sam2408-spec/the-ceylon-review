<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8" doctype-system="about:legacy-compat"/>
<xsl:template match="/rss/channel">
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>RSS feed — The Ceylon Review</title>
<style>body{margin:0;background:#f6f1dc;color:#1c1c1c;font:17px/1.55 Georgia,serif}main{max-width:720px;margin:0 auto;padding:24px 16px}
h1{color:#7a1f2b;margin:0 0 6px}.note{background:#fff;border-left:4px solid #7a1f2b;padding:10px 14px;margin:16px 0 28px;font:14px/1.5 system-ui,sans-serif}
article{border-top:1px solid #d9cfa8;padding:16px 0}article h2{font-size:20px;margin:0 0 4px}a{color:#7a1f2b}.m{font:12px system-ui,sans-serif;color:#6b6b6b;text-transform:uppercase;letter-spacing:.05em}p{margin:6px 0 0}</style></head>
<body><main>
<h1>The Ceylon Review</h1>
<div class="m">RSS feed</div>
<div class="note">This is the site's RSS feed. News readers and Google use it to find new articles. Copy this page's address into a feed reader (such as Feedly) to follow The Ceylon Review.</div>
<xsl:for-each select="item"><article>
<div class="m"><xsl:value-of select="category"/> · <xsl:value-of select="substring(pubDate,1,16)"/></div>
<h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
<p><xsl:value-of select="description"/></p></article></xsl:for-each>
</main></body></html>
</xsl:template>
</xsl:stylesheet>
