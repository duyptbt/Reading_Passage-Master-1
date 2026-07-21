import { AnalysisResponse } from "./types";

export const defaultPassage = `Humans

When you go to the zoo, you can see many kinds of animals. For example, our zoo has monkeys, giraffes, zebras, tigers, and lions. Our zoo also has snakes, different birds, and even a big white bear. Of course, when you go to the zoo, you also see another kind of animal. However, this animal is not in a cage. I am talking about humans! Humans are animals, just like horses or birds, but we often separate ourselves from other animals.

One reason humans think of themselves as special is because we have language. No other animals have language. They may have a message system, but they do not have language. This means that other animals do not talk about the future or about things that are not real. They cannot say things that are not true and they cannot describe a dream. Also, other animals cannot typically explain a new experience. Human language does these things very well. So, this makes humans stand out from other animals.

Of course, language is only one of the tools which lets humans do many things. There are many other tools that humans use and that make them special compared to other animals. While other animals use tools, they do not use them nearly as much as humans do. Some animals may use tools to get food, build a home, or protect themselves. Humans, on the other hand, use tools in many other ways. For example, we have all kinds of tools for making life easier and more convenient. Cars, telephones, and books are all examples of human tools that help us in our day-to-day lives. Typically, we do not find other animals developing these kinds of tools.

Feelings are another way that humans view themselves as different from other animals. We feel anger, sadness, joy, worry, excitement, and so on. While some scientists say that animals have feelings, they do not seem to have as many feelings. Also, animal feelings may not be as complicated. For example, we can feel many degrees of feelings (from not happy to mad to very angry). Humans can also feel two or more feelings at once. When we say we are disappointed, we probably feel some anger and some sadness at the same time. For this reason, humans often think in very complicated ways.

Humans like to think they are special. Clearly we are. However, we should not forget that we are also animals.`;

export const defaultAnalysis: AnalysisResponse = {
  vocab: [
    {
      word: "separate",
      lemma: "separate",
      level: "B1",
      ipa: "/ˈsep.ər.eɪt/",
      defEn: "To divide, split, or keep people or things apart from each other.",
      defVi: "Chia tách, tách rời, ngăn cách.",
      exampleEn: "We often separate ourselves from other animals.",
      exampleVi: "Chúng ta thường tự tách mình ra khỏi các động vật khác."
    },
    {
      word: "typically",
      lemma: "typically",
      level: "B2",
      ipa: "/ˈtɪp.ɪ.kəl.i/",
      defEn: "In a way that shows all the characteristics you would expect from someone or something; generally.",
      defVi: "Thông thường, điển hình, một cách đặc trưng.",
      exampleEn: "Typically, we do not find other animals developing these kinds of tools.",
      exampleVi: "Thông thường, chúng ta không thấy các loài động vật khác phát triển những loại công cụ này."
    },
    {
      word: "stand out",
      lemma: "stand out",
      level: "B2",
      ipa: "/stænd aʊt/",
      defEn: "To be much better, more prominent, or more noticeable than other similar things or people.",
      defVi: "Nổi bật, xuất chúng, nổi trội hơn hẳn.",
      exampleEn: "This makes humans stand out from other animals.",
      exampleVi: "Điều này làm cho con người nổi bật hơn hẳn so với các loài động vật khác."
    },
    {
      word: "convenient",
      lemma: "convenient",
      level: "B1",
      ipa: "/kənˈviː.ni.ənt/",
      defEn: "Suitable, useful, or easy to use for a particular purpose without causing trouble.",
      defVi: "Tiện lợi, thuận tiện, dễ dàng sử dụng.",
      exampleEn: "We have all kinds of tools for making life easier and more convenient.",
      exampleVi: "Chúng ta có đủ các loại công cụ để làm cho cuộc sống dễ dàng và tiện lợi hơn."
    },
    {
      word: "complicated",
      lemma: "complicated",
      level: "B2",
      ipa: "/ˈkɒm.plɪ.keɪ.tɪd/",
      defEn: "Involving many different parts, details, or aspects in a way that is difficult to understand.",
      defVi: "Phức tạp, rắc rối, có nhiều chi tiết khó hiểu.",
      exampleEn: "Animal feelings may not be as complicated.",
      exampleVi: "Cảm xúc của động vật có thể không quá phức tạp như vậy."
    },
    {
      word: "degrees",
      lemma: "degree",
      level: "B2",
      ipa: "/dɪˈɡriːz/",
      defEn: "Amounts, levels, or steps in a scale of intensity or quality.",
      defVi: "Mức độ, cấp độ khác nhau.",
      exampleEn: "We can feel many degrees of feelings (from not happy to mad).",
      exampleVi: "Chúng ta có thể cảm thấy nhiều mức độ cảm xúc khác nhau (từ không vui cho đến tức điên)."
    },
    {
      word: "disappointed",
      lemma: "disappointed",
      level: "B1",
      ipa: "/ˌdɪs.əˈpɔɪn.tɪd/",
      defEn: "Unhappy or discouraged because your hopes, expectations, or plans did not come true.",
      defVi: "Thất vọng, chán nản vì kỳ vọng không thành.",
      exampleEn: "When we say we are disappointed, we probably feel some anger.",
      exampleVi: "Khi nói mình thất vọng, ta có lẽ đang cảm thấy một chút giận dữ."
    }
  ],
  keySentences: [
    {
      original: "Humans are animals, just like horses or birds, but we often separate ourselves from other animals.",
      importance: "Shows how humans categorize themselves uniquely while acknowledging biological links. Features a contrast clause with 'but' and a reflexive verb 'separate ourselves'.",
      importanceVi: "Chỉ ra cách con người tự phân loại bản thân một cách độc đáo trong khi vẫn thừa nhận mối liên hệ sinh học. Sử dụng mệnh đề tương phản với 'but' và động từ phản thân 'separate ourselves'.",
      paraphrases: [
        {
          text: "Although humans share the same animal kingdom as horses and birds, we tend to distinguish ourselves from them.",
          style: "Academic/Formal",
          explanation: "Uses a concessive 'Although' clause and replaces 'separate ourselves' with the more formal 'distinguish ourselves'."
        },
        {
          text: "Even though we are biologically animals, like birds or horses, we frequently view ourselves as a distinct group.",
          style: "Advanced Grammar",
          explanation: "Emphasizes biological classification and uses 'view ourselves as a distinct group' to replace 'separate ourselves'."
        },
        {
          text: "We're actually animals too, just like horses and birds, but we usually set ourselves apart.",
          style: "Conversational",
          explanation: "Uses the phrasal verb 'set ourselves apart' and a natural conversational tone."
        }
      ]
    },
    {
      original: "Typically, we do not find other animals developing these kinds of tools.",
      importance: "Features an introductory adverb 'Typically' to qualify the statement and uses a participle clause ('developing...') acting as an object complement.",
      importanceVi: "Sử dụng trạng từ 'Typically' ở đầu câu để định tính nhận định và mệnh đề phân từ ('developing...') đóng vai trò bổ ngữ cho tân ngữ.",
      paraphrases: [
        {
          text: "In general, the creation and evolution of such instruments are not observed in other animal species.",
          style: "Academic/Formal",
          explanation: "Converts 'developing these kinds of tools' into a passive noun phrase 'the creation and evolution of such instruments are not observed'."
        },
        {
          text: "Generally speaking, other animals rarely create or evolve tools of this nature.",
          style: "Conversational",
          explanation: "Uses 'Generally speaking' and swaps the negative structure 'do not find' for 'rarely create'."
        },
        {
          text: "It is unusual for non-human species to innovate and manufacture this type of equipment.",
          style: "Advanced Grammar",
          explanation: "Uses an preparatory 'It is...' construction with 'innovate and manufacture' to enhance vocabulary sophistication."
        }
      ]
    },
    {
      original: "When we say we are disappointed, we probably feel some anger and some sadness at the same time.",
      importance: "Illustrates the complexity of human emotions by linking three distinct states (disappointment, anger, sadness) using a temporal 'When' clause and a qualifying adverb 'probably'.",
      importanceVi: "Minh họa sự phức tạp của cảm xúc con người bằng cách liên kết ba trạng thái khác nhau sử dụng mệnh đề chỉ thời gian 'When' và trạng từ giảm nhẹ 'probably'.",
      paraphrases: [
        {
          text: "Experiencing disappointment often involves the simultaneous feeling of both anger and sorrow.",
          style: "Academic/Formal",
          explanation: "Uses a gerund subject 'Experiencing' and the academic adjective 'simultaneous' instead of 'at the same time'."
        },
        {
          text: "If we feel disappointed, we're likely experiencing a mix of anger and sadness all at once.",
          style: "Conversational",
          explanation: "Rephrases with 'a mix of... all at once' which is very natural in speech."
        },
        {
          text: "Disappointment typically manifests as a co-occurrence of anger and grief.",
          style: "Advanced Grammar",
          explanation: "Elevates vocabulary with terms like 'manifests', 'co-occurrence', and 'grief' for highly advanced comprehension."
        }
      ]
    }
  ],
  ieltsQuestions: [
    {
      id: "ielts_1",
      type: "true-false-notgiven",
      instruction: "Do the following statements agree with the information given in the reading passage? Select TRUE, FALSE, or NOT GIVEN.",
      questionText: "According to paragraph 2, some animals possess a language system that can describe future events.",
      options: ["TRUE", "FALSE", "NOT GIVEN"],
      correctAnswer: "FALSE",
      explanation: "Paragraph 2 states that other animals 'may have a message system, but they do not have language. This means that other animals do not talk about the future or about things that are not real.' Therefore, the statement is FALSE.",
      explanationVi: "Đoạn 2 nêu rõ rằng các loài động vật khác 'có thể có một hệ thống thông điệp, nhưng chúng không có ngôn ngữ. Điều này có nghĩa là các loài động vật khác không nói về tương lai hoặc những điều không có thật.' Vì vậy, câu nhận định này là FALSE."
    },
    {
      id: "ielts_2",
      type: "true-false-notgiven",
      instruction: "Do the following statements agree with the information given in the reading passage? Select TRUE, FALSE, or NOT GIVEN.",
      questionText: "Humans feel a wider range and more complex combinations of emotions than other animals.",
      options: ["TRUE", "FALSE", "NOT GIVEN"],
      correctAnswer: "TRUE",
      explanation: "Paragraph 4 explains: 'While some scientists say that animals have feelings, they do not seem to have as many feelings. Also, animal feelings may not be as complicated.' It also notes humans can feel two or more feelings at once. Thus, the statement is TRUE.",
      explanationVi: "Đoạn 4 giải thích: 'Trong khi một số nhà khoa học nói rằng động vật có cảm xúc, chúng dường như không có nhiều cảm xúc như vậy. Ngoài ra, cảm xúc của động vật có thể không quá phức tạp.' Nó cũng lưu ý con người có thể cảm thấy hai hoặc nhiều cảm xúc cùng một lúc. Do đó, câu nhận định này là TRUE."
    },
    {
      id: "ielts_3",
      type: "text-completion",
      instruction: "Complete the sentence below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
      questionText: "According to the passage, cars, telephones, and books are examples of human _________ designed to make daily life more convenient.",
      correctAnswer: "tools",
      explanation: "Paragraph 3 states: 'Cars, telephones, and books are all examples of human tools that help us in our day-to-day lives.' The exact word from the passage that fits is 'tools'.",
      explanationVi: "Đoạn 3 viết: 'Ô tô, điện thoại và sách đều là những ví dụ về công cụ (tools) của con người giúp ích cho chúng ta trong cuộc sống hàng ngày.' Từ chính xác trong bài đọc là 'tools'."
    }
  ],
  vstepToeflQuestions: [
    {
      id: "vstep_1",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, C, or D) to answer the question based on the passage.",
      questionText: "What makes human language unique compared to animal message systems?",
      options: [
        "A. It allows humans to talk about unreal things and describe dreams.",
        "B. It is only used to express basic feelings like anger and joy.",
        "C. It is developed slowly over many generations using tools.",
        "D. It is used primarily to protect humans from wild animals."
      ],
      correctAnswer: "A. It allows humans to talk about unreal things and describe dreams.",
      explanation: "Paragraph 2 states: 'This means that other animals do not talk about the future or about things that are not real. They cannot say things that are not true and they cannot describe a dream.' Hence, option A is correct.",
      explanationVi: "Đoạn 2 nêu rõ: 'Điều này có nghĩa là các động vật khác không nói về tương lai hay những điều không có thật. Chúng không thể nói những điều không đúng sự thật và không thể tả lại một giấc mơ.' Do đó, phương án A là chính xác."
    },
    {
      id: "vstep_2",
      type: "multiple-choice",
      instruction: "Choose the word/phrase (A, B, C, or D) that is CLOSEST in meaning to the highlighted word in the passage.",
      questionText: "The word 'complicated' in paragraph 4 is closest in meaning to:",
      options: [
        "A. simple",
        "B. complex",
        "C. interesting",
        "D. confusing"
      ],
      correctAnswer: "B. complex",
      explanation: "'Complicated' means involving many different parts, details, or aspects in a way that is difficult to understand, which is closest to 'complex' (phức tạp).",
      explanationVi: "'Complicated' có nghĩa là gồm nhiều phần hoặc khía cạnh phức tạp khó hiểu, gần nghĩa nhất với từ 'complex' (phức tạp)."
    },
    {
      id: "vstep_3",
      type: "multiple-choice",
      instruction: "Choose the correct answer (A, B, C, or D) to complete the sentence.",
      questionText: "Human language is one of the key factors that makes humans _________ from other animals.",
      options: [
        "A. separate",
        "B. standing out",
        "C. stand out",
        "D. typically"
      ],
      correctAnswer: "C. stand out",
      explanation: "The phrase 'make someone stand out' uses the bare infinitive. The passage says: 'So, this makes humans stand out from other animals.' Hence 'stand out' is correct.",
      explanationVi: "Cấu trúc 'make someone do something' đi với động từ nguyên mẫu không 'to'. Bài viết ghi: 'So, this makes humans stand out from other animals.' Vì vậy, 'stand out' là đáp án đúng."
    }
  ],
  geQuestions: [
    {
      id: "ge_1",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "This reading is about:",
      options: [
        "a. different types of zoo animals",
        "b. where humans live",
        "c. things that make humans different"
      ],
      correctAnswer: "c. things that make humans different",
      explanation: "The passage discusses various aspects like language, tools, and feelings that make humans stand out and different from other animals.",
      explanationVi: "Bài đọc thảo luận về các khía cạnh khác nhau như ngôn ngữ, công cụ và cảm xúc giúp con người nổi bật và khác biệt so với các loài động vật khác."
    },
    {
      id: "ge_2",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "According to the passage, animals cannot communicate about:",
      options: [
        "a. danger",
        "b. food",
        "c. things that are not real"
      ],
      correctAnswer: "c. things that are not real",
      explanation: "Paragraph 2 states: 'This means that other animals do not talk about the future or about things that are not real.'",
      explanationVi: "Đoạn 2 nêu rõ: 'Điều này có nghĩa là các loài động vật khác không nói về tương lai hoặc những điều không có thật.'"
    },
    {
      id: "ge_3",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "According to the reading, humans are different because:",
      options: [
        "a. they use language",
        "b. they live in houses",
        "c. they have dreams"
      ],
      correctAnswer: "a. they use language",
      explanation: "Paragraph 2 states: 'One reason humans think of themselves as special is because we have language.'",
      explanationVi: "Đoạn 2 nêu rõ: 'Một lý do con người nghĩ mình đặc biệt là vì chúng ta có ngôn ngữ.'"
    },
    {
      id: "ge_4",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "According to the reading, which of the following is true?",
      options: [
        "a. Animals cannot explain experiences.",
        "b. Humans do not talk about the future.",
        "c. No other animals use tools."
      ],
      correctAnswer: "a. Animals cannot explain experiences.",
      explanation: "Paragraph 2 states: 'Also, other animals cannot typically explain a new experience.'",
      explanationVi: "Đoạn 2 ghi: 'Ngoài ra, các loài động vật khác thông thường không thể giải thích một trải nghiệm mới.'"
    },
    {
      id: "ge_5",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "The writer says that animals use tools for all of the following EXCEPT:",
      options: [
        "a. to get food",
        "b. to find a way home",
        "c. for protection"
      ],
      correctAnswer: "b. to find a way home",
      explanation: "Paragraph 3 mentions animals using tools to 'get food, build a home, or protect themselves'. It does not mention using them to 'find a way home'.",
      explanationVi: "Đoạn 3 đề cập đến việc động vật sử dụng công cụ để 'kiếm thức ăn, xây nhà, hoặc bảo vệ bản thân'. Nó không đề cập đến việc sử dụng chúng để 'tìm đường về nhà'."
    },
    {
      id: "ge_6",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "According to the reading, which sentence is true?",
      options: [
        "a. Animals are developing better tools.",
        "b. Language is a type of tool.",
        "c. Tools are not used to make life more convenient."
      ],
      correctAnswer: "b. Language is a type of tool.",
      explanation: "Paragraph 3 states: 'Of course, language is only one of the tools which lets humans do many things.'",
      explanationVi: "Đoạn 3 viết: 'Tất nhiên, ngôn ngữ chỉ là một trong những công cụ cho phép con người làm nhiều việc.'"
    },
    {
      id: "ge_7",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "According to the reading, animals have:",
      options: [
        "a. no feelings",
        "b. simple feelings",
        "c. more feelings than humans"
      ],
      correctAnswer: "b. simple feelings",
      explanation: "Paragraph 4 explains: 'While some scientists say that animals have feelings, they do not seem to have as many feelings. Also, animal feelings may not be as complicated.' This suggests their feelings are simpler.",
      explanationVi: "Đoạn 4 giải thích: 'Trong khi một số nhà khoa học nói rằng động vật có cảm xúc, chúng dường như không có nhiều cảm xúc như vậy. Ngoài ra, cảm xúc của động vật có thể không quá phức tạp.' Điều này cho thấy cảm xúc của chúng đơn giản hơn."
    },
    {
      id: "ge_8",
      type: "multiple-choice",
      instruction: "Choose the correct option (A, B, or C) to answer the question based on the passage.",
      questionText: "The writer says that:",
      options: [
        "a. humans are special and are not animals",
        "b. humans are animals but are special",
        "c. humans do not feel more than one emotion at one time"
      ],
      correctAnswer: "b. humans are animals but are special",
      explanation: "The text says: 'Humans like to think they are special. Clearly we are. However, we should not forget that we are also animals.'",
      explanationVi: "Văn bản viết: 'Con người thích nghĩ mình đặc biệt. Rõ ràng là chúng ta như vậy. Tuy nhiên, chúng ta không nên quên rằng chúng ta cũng là động vật.'"
    }
  ]
};
