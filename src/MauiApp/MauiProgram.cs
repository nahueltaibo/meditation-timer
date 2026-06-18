using BasicAppiumSample.Meditation;
using Microsoft.Extensions.Logging;

namespace BasicAppiumSample;

public static class MauiProgram
{
	public static MauiApp CreateMauiApp()
	{
		var builder = MauiApp.CreateBuilder();
		builder
			.UseMauiApp<App>()
			.ConfigureFonts(fonts =>
			{
				fonts.AddFont("OpenSans-Regular.ttf", "OpenSansRegular");
				fonts.AddFont("OpenSans-Semibold.ttf", "OpenSansSemibold");
			});

		builder.Services.AddSingleton(TimeProvider.System);
		builder.Services.AddSingleton<IPreferences>(_ => Preferences.Default);
		builder.Services.AddSingleton<ISettingsStore, MauiSettingsStore>();
		builder.Services.AddSingleton<IMeditationDefaultsStore, PreferencesMeditationDefaultsStore>();
		builder.Services.AddSingleton<IMeditationResultsStore>(_ =>
			new JsonMeditationResultsStore(Path.Combine(FileSystem.AppDataDirectory, "meditation-results.json")));
		builder.Services.AddSingleton<IBellPlayer, BundledBellPlayer>();
		builder.Services.AddTransient<ITickSource>(_ =>
		{
			var dispatcher = Dispatcher.GetForCurrentThread()
				?? throw new InvalidOperationException("No dispatcher is available for the meditation timer.");
			return new DispatcherTickSource(dispatcher);
		});
		builder.Services.AddTransient<MeditationTimerViewModel>();
		builder.Services.AddTransient<MainPage>();

#if DEBUG
		//builder.Logging.AddDebug();
#endif

		return builder.Build();
	}
}