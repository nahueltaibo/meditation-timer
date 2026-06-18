namespace BasicAppiumSample;

public static class CounterTextFormatter
{
    public static string Format(int count)
    {
        return count == 1 ? $"Clicked {count} time" : $"Clicked {count} times";
    }
}