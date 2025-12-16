/**
 * Cloudflare Pages Function (Advanced Mode)
 * 这个脚本既充当 Web 服务器，又充当 API 后端
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. 如果请求的是静态资源（css, js, fonts, images）
    // 直接从 Cloudflare 的静态资产库 (env.ASSETS) 返回，不做处理
    if (url.pathname.includes('.') && !url.pathname.endsWith('.html')) {
      return env.ASSETS.fetch(request);
    }

    // 2. 如果请求的是主页 (/) 或其他路径 -> 执行 SSR 逻辑
    
    // A. 获取原始的 HTML 模板 (由 Vite 构建生成的)
    const response = await env.ASSETS.fetch(request);
    let html = await response.text();

    // B. 执行之前的后端逻辑 (获取 IP 信息)
    const ip = request.headers.get('CF-Connecting-IP');
    const cf = request.cf || {};

    // 辅助函数
    const getContinentName = (code) => {
        const continents = { "AF": "Africa", "AN": "Antarctica", "AS": "Asia", "EU": "Europe", "NA": "North America", "OC": "Oceania", "SA": "South America", "T1": "Tor Network" };
        return continents[code] || "Unknown";
    };
    const getCountryName = (code) => {
        try {
            if (!code) return "Unknown";
            if (code === 'T1') return "Tor Exit Node";
            const regionNames = new Intl.DisplayNames(['en'], {type: 'region'});
            return regionNames.of(code);
        } catch (e) { return code; }
    };

    let networkType = "clearnet";
    if (cf.country === 'T1' || cf.continent === 'T1') networkType = "tor";

    // 构造数据对象
    const data = {
      ip: ip,
      from: networkType,
      asn: {
        number: cf.asn,
        organization: cf.asOrganization
      },
      continent: {
        code: cf.continent,
        name: getContinentName(cf.continent)
      },
      country: {
        code: cf.country,
        name: getCountryName(cf.country),
        isEU: cf.isEUCountry === "1"
      },
      location: {
        latitude: cf.latitude,
        longitude: cf.longitude,
        timeZone: cf.timezone,
        accuracy: 0,
        city: cf.city || "",
        zip: cf.postalCode || "",
        province: cf.region || "",
        metroCode: cf.metroCode
      }
    };

    // C. 核心步骤：将数据直接注入 HTML
    // 我们把 <!--__DATA_PLACEHOLDER__--> 替换成把数据赋值给 window.__IP_DATA__ 的脚本
    const scriptToInject = `<script>window.__IP_DATA__ = ${JSON.stringify(data)};</script>`;
    
    // 注入脚本
    const finalHtml = html.replace('<!--__DATA_PLACEHOLDER__-->', scriptToInject);

    // D. 返回最终的 HTML
    return new Response(finalHtml, {
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        // 可选：添加缓存控制，例如 private, no-cache 确保每次都获取最新 IP
        "Cache-Control": "private, no-cache"
      }
    });
  }
};
