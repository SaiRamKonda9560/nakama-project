let InitModule: nkruntime.InitModule = function (ctx: any, logger: any, nk: any, initializer: any) {
  initializer.registerMatch('lobby', {
    matchInit,
    matchJoinAttempt,
    matchJoin,
    matchLeave,
    matchLoop,
    matchSignal,
    matchTerminate,
  });
  initializer.registerMatchmakerMatched(matchmakerMatched);
  initializer.registerRpc("signal", signal);
  initializer.registerRpc("time", time);

  try {
          const res = nk.httpRequest(
      'https://raw.githubusercontent.com/SaiRamKonda9560/words/refs/heads/main/Words.json',
      'get',
      { 'Accept': 'application/json' }
      );
     wordsGenInstance = new wordsGen(res.body);

    logger.info("✅ Words cached to storage");
  } catch (err) {
    logger.error("❌ Failed to fetch words: %s", String(err));
  }



  // RPC to save player data
  const savePlayerData: nkruntime.RpcFunction = (ctx:any, logger:any, nk:any, payload:any) => {
    const userId = ctx.userId;
    if (!userId) throw new Error("User not authenticated.");

    const data = JSON.parse(payload); // Example: { coins: 100, wins: 5 }
    nk.storageWrite([
      {
        collection: "player_data",
        key: "profile",
        userId: userId,
        value: data
      }
    ]);
    return JSON.stringify({ success: true });
  };

  // RPC to load player data
  const loadPlayerData: nkruntime.RpcFunction = (ctx:any, logger:any, nk:any, payload:any) => {
    const userId = ctx.userId;
    const objects = nk.storageRead([
      {
        collection: "player_data",
        key: "profile",
        userId: userId
      }
    ]);
    if (objects.length === 0) return JSON.stringify({ coins: 0, wins: 0 });
    return JSON.stringify(objects[0].value);
  };

  nk.registerRpc("save_player_data", savePlayerData);
  nk.registerRpc("load_player_data", loadPlayerData);



}
let wordsGenInstance:wordsGen;
const getWordoInstance=function():wordsGen{
 return wordsGenInstance;
}