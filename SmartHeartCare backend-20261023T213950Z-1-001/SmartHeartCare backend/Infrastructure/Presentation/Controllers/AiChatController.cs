using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace Presentation.Controllers
{
    [AllowAnonymous]
    [ApiController]
    [Route("api/[controller]")]
    public class AiChatController : ControllerBase
    {
        private static readonly HttpClient PythonChatClient = new()
        {
            Timeout = TimeSpan.FromSeconds(50)
        };

        [HttpPost]
        [HttpPost("/api/chat")]
        public async Task<IActionResult> Ask([FromBody] AiChatRequest request)
        {
            var prompt = ExtractPrompt(request);
            var pythonReply = await TryGetPythonReplyAsync(request, prompt);
            if (!string.IsNullOrWhiteSpace(pythonReply))
                return Ok(new { reply = pythonReply, source = "python-ai" });

            var reply = BuildReply(prompt, request.Lang);
            return Ok(new { reply, source = "local-fallback" });
        }

        private static async Task<string?> TryGetPythonReplyAsync(AiChatRequest request, string prompt)
        {
            var endpoint = Environment.GetEnvironmentVariable("SMARTHEARTCARE_CHATBOT_URL")
                ?? "http://localhost:5000/api/chat";

            try
            {
                var payload = new
                {
                    message = prompt,
                    contents = request.Contents.ValueKind == JsonValueKind.Undefined ? null : (object)request.Contents,
                    system_instruction = ExtractSystemInstruction(request),
                    lang = request.Lang
                };

                using var response = await PythonChatClient.PostAsJsonAsync(endpoint, payload);
                if (!response.IsSuccessStatusCode)
                    return null;

                var json = await response.Content.ReadFromJsonAsync<JsonElement>();
                return json.TryGetProperty("reply", out var reply) && reply.ValueKind == JsonValueKind.String
                    ? reply.GetString()
                    : null;
            }
            catch
            {
                return null;
            }
        }

        private static string? ExtractSystemInstruction(AiChatRequest request)
        {
            if (request.System_Instruction.ValueKind == JsonValueKind.String)
                return request.System_Instruction.GetString();

            if (request.System_Instruction.ValueKind == JsonValueKind.Object &&
                request.System_Instruction.TryGetProperty("parts", out var parts) &&
                parts.ValueKind == JsonValueKind.Array)
            {
                foreach (var part in parts.EnumerateArray())
                {
                    if (part.TryGetProperty("text", out var text) && text.ValueKind == JsonValueKind.String)
                        return text.GetString();
                }
            }

            return null;
        }

        private static string ExtractPrompt(AiChatRequest request)
        {
            if (!string.IsNullOrWhiteSpace(request.Message))
                return request.Message;

            if (request.Contents.ValueKind != JsonValueKind.Array)
                return string.Empty;

            for (var i = request.Contents.GetArrayLength() - 1; i >= 0; i--)
            {
                var item = request.Contents[i];
                if (!item.TryGetProperty("parts", out var parts) || parts.ValueKind != JsonValueKind.Array)
                    continue;

                foreach (var part in parts.EnumerateArray())
                {
                    if (part.TryGetProperty("text", out var text) && text.ValueKind == JsonValueKind.String)
                        return text.GetString() ?? string.Empty;
                }
            }

            return string.Empty;
        }

        private static string BuildReply(string prompt, string? lang)
        {
            var isArabic = string.Equals(lang, "ar", StringComparison.OrdinalIgnoreCase);
            var normalized = prompt.ToLowerInvariant();

            if (string.IsNullOrWhiteSpace(prompt))
                return isArabic
                    ? "اكتب سؤالك أو صف الأعراض، وسأساعدك بإرشادات قلبية تعليمية واضحة."
                    : "Tell me your question or symptoms, and I will give clear educational heart-care guidance.";

            if (ContainsAny(normalized, "chest pain", "angina", "stemi", "nstemi", "heart attack", "mi", "ضيق", "صدر", "جلطة", "ذبحة"))
                return isArabic ? ArabicEmergencyReply() : EnglishEmergencyReply();

            if (ContainsAny(normalized, "ecg", "ekg", "qrs", "st segment", "t wave", "رسم القلب", "تخطيط"))
                return isArabic ? ArabicEcgReply() : EnglishEcgReply();

            if (ContainsAny(normalized, "blood pressure", "hypertension", "bp", "ضغط"))
                return isArabic ? ArabicBloodPressureReply() : EnglishBloodPressureReply();

            if (ContainsAny(normalized, "food", "diet", "nutrition", "cholesterol", "salt", "طعام", "غذاء", "كوليسترول", "ملح"))
                return isArabic ? ArabicNutritionReply() : EnglishNutritionReply();

            return isArabic ? BuildArabicGeneralReply(prompt) : BuildEnglishGeneralReply(prompt);
        }

        private static bool ContainsAny(string value, params string[] terms)
            => terms.Any(value.Contains);

        private static string EnglishEmergencyReply()
            => """
            **ASSESSMENT:** Chest pain or suspected heart attack symptoms should be treated urgently.

            **NEXT STEPS:** If pain is severe, crushing, lasts more than 5 minutes, or comes with sweating, nausea, fainting, or shortness of breath, call emergency services now. Do not drive yourself.

            **WHAT TO TRACK:** Symptom start time, pain location, radiation to arm/jaw/back, blood pressure, pulse, oxygen saturation, medications taken, and any ECG result.

            **DISCLAIMER:** Educational only. A clinician must evaluate urgent cardiac symptoms.
            """;

        private static string EnglishEcgReply()
            => """
            **ECG READING CHECKLIST:** Rate, rhythm, axis, P waves, PR interval, QRS width, ST segment, T waves, QT interval, then compare with old ECGs.

            **RED FLAGS:** ST elevation/depression, new left bundle branch block, wide-complex tachycardia, severe bradycardia, or irregularly irregular rhythm need prompt medical review.

            **NEXT STEP:** Share the measured values or upload a clear ECG image, and confirm symptoms and age.

            **DISCLAIMER:** Educational only. ECGs need clinician interpretation in clinical context.
            """;

        private static string EnglishBloodPressureReply()
            => """
            **ASSESSMENT:** Blood pressure risk depends on repeated readings, not a single number.

            **PLAN:** Measure after 5 minutes seated, keep a 7-day log, reduce salt, prioritize sleep, walk regularly, and review medications with your doctor.

            **URGENT SIGNS:** Seek urgent care for very high readings with chest pain, weakness, confusion, severe headache, shortness of breath, or vision changes.
            """;

        private static string EnglishNutritionReply()
            => """
            **HEART-HEALTHY NUTRITION:** Build meals around vegetables, fruit, legumes, whole grains, fish, olive oil, nuts, and low-fat dairy.

            **LIMIT:** Salt, fried foods, processed meats, sugary drinks, trans fats, and large portions of refined carbohydrates.

            **PRACTICAL TARGET:** Half the plate vegetables, one quarter lean protein, one quarter high-fiber carbohydrates, with water as the default drink.
            """;

        private static string BuildEnglishGeneralReply(string prompt)
        {
            var sb = new StringBuilder();
            sb.AppendLine("**ASSESSMENT:** I can help with educational heart-care guidance based on what you described.");
            sb.AppendLine();
            sb.AppendLine($"**YOUR QUESTION:** {prompt}");
            sb.AppendLine();
            sb.AppendLine("**GENERAL PLAN:** Track symptoms, blood pressure, pulse, medications, activity tolerance, sleep, diet, and any recent test results. Share exact numbers when possible.");
            sb.AppendLine();
            sb.AppendLine("**SAFETY:** For chest pain, fainting, severe shortness of breath, one-sided weakness, or blue lips, seek emergency care immediately.");
            sb.AppendLine();
            sb.AppendLine("**DISCLAIMER:** Educational only and not a substitute for a cardiologist.");
            return sb.ToString();
        }

        private static string ArabicEmergencyReply()
            => """
            **التقييم:** ألم الصدر أو الاشتباه في جلطة قلبية يحتاج تعاملاً عاجلاً.

            **الخطوات التالية:** إذا كان الألم شديداً أو ضاغطاً أو مستمراً أكثر من 5 دقائق أو معه تعرق أو غثيان أو إغماء أو ضيق نفس، اتصل بالإسعاف فوراً ولا تقُد بنفسك.

            **ما يجب تسجيله:** وقت بداية الأعراض، مكان الألم، امتداده للذراع أو الفك أو الظهر، الضغط، النبض، الأكسجين، الأدوية، وأي نتيجة ECG.

            **تنبيه:** هذه معلومات تعليمية فقط، والأعراض العاجلة تحتاج طبيباً فوراً.
            """;

        private static string ArabicEcgReply()
            => """
            **خطوات قراءة ECG:** المعدل، النظم، المحور، موجات P، فترة PR، عرض QRS، مقطع ST، موجات T، فترة QT، ثم المقارنة برسم سابق إن وجد.

            **علامات مهمة:** ارتفاع أو انخفاض ST، حصار جديد، تسرع بطيني، بطء شديد، أو نظم غير منتظم يحتاج مراجعة طبية سريعة.

            **الخطوة التالية:** أرسل القيم المقاسة أو صورة واضحة لرسم القلب مع العمر والأعراض.

            **تنبيه:** القراءة تعليمية فقط ويجب تفسير ECG حسب الحالة السريرية.
            """;

        private static string ArabicBloodPressureReply()
            => """
            **التقييم:** خطورة ضغط الدم تعتمد على قراءات متكررة وليس قراءة واحدة فقط.

            **الخطة:** قِس الضغط بعد 5 دقائق راحة، سجّل القراءات لمدة 7 أيام، قلل الملح، اهتم بالنوم، مارس المشي، وراجع الأدوية مع الطبيب.

            **علامات طارئة:** اطلب رعاية عاجلة إذا كان الضغط عالياً جداً مع ألم صدر، ضعف، تشوش، صداع شديد، ضيق نفس، أو تغير في النظر.
            """;

        private static string ArabicNutritionReply()
            => """
            **غذاء صحي للقلب:** اجعل الوجبات مبنية على الخضار، الفواكه، البقوليات، الحبوب الكاملة، السمك، زيت الزيتون، المكسرات، ومنتجات ألبان قليلة الدسم.

            **قلل من:** الملح، المقليات، اللحوم المصنعة، المشروبات السكرية، الدهون المتحولة، والكربوهيدرات المكررة بكميات كبيرة.

            **هدف عملي:** نصف الطبق خضار، ربع بروتين خفيف، ربع كربوهيدرات غنية بالألياف، والماء هو المشروب الأساسي.
            """;

        private static string BuildArabicGeneralReply(string prompt)
        {
            var sb = new StringBuilder();
            sb.AppendLine("**التقييم:** أستطيع مساعدتك بإرشادات تعليمية للعناية بالقلب حسب ما وصفته.");
            sb.AppendLine();
            sb.AppendLine($"**سؤالك:** {prompt}");
            sb.AppendLine();
            sb.AppendLine("**خطة عامة:** سجّل الأعراض، الضغط، النبض، الأدوية، تحمل المجهود، النوم، الغذاء، وأي نتائج تحاليل أو فحوصات. الأرقام الدقيقة تساعد كثيراً.");
            sb.AppendLine();
            sb.AppendLine("**السلامة:** عند ألم صدر، إغماء، ضيق نفس شديد، ضعف في جهة واحدة، أو ازرقاق الشفاه، اطلب طوارئ فوراً.");
            sb.AppendLine();
            sb.AppendLine("**تنبيه:** معلومات تعليمية فقط ولا تغني عن طبيب القلب.");
            return sb.ToString();
        }
    }

    public class AiChatRequest
    {
        public string? Message { get; set; }
        public string? Lang { get; set; }
        public JsonElement Contents { get; set; }
        public JsonElement System_Instruction { get; set; }
    }
}
