(async () => {
  const result = [];
  for (const [slug,id] of [['konosuba',30831],['rezero',31240],['mushoku',39535],['railgun',6213],['index',4654],['steinsgate',9253]]) {
    const response = await fetch('https://api.jikan.moe/v4/anime/' + id);
    if (!response.ok) throw new Error(slug + ': ' + response.status);
    const {data} = await response.json();
    result.push({slug,title:data.title,image:data.images.webp.large_image_url,source:data.url});
    await new Promise(resolve=>setTimeout(resolve,1100));
  }
  return JSON.stringify(result);
})()
