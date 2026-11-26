
function About() {
  const technologies = [
    {
      number: '01',
      name: 'React',
      category: 'Frontend',
      description: 'Builds the interactive and responsive user interface.',
      icon: '⚛',
      color: 'tech-blue',
    },
    {
      number: '02',
      name: 'FastAPI',
      category: 'Backend',
      description: 'Connects the frontend with the trained ANN model.',
      icon: '⚡',
      color: 'tech-green',
    },
    {
      number: '03',
      name: 'TensorFlow / Keras',
      category: 'Deep Learning',
      description: 'Creates and runs the Artificial Neural Network.',
      icon: '🧠',
      color: 'tech-orange',
    },
    {
      number: '04',
      name: 'Scikit-learn',
      category: 'Data Processing',
      description: 'Handles encoding, scaling and preprocessing.',
      icon: '📊',
      color: 'tech-purple',
    },
  ]

  const workflow = [
    {
      number: '01',
      title: 'Customer Input',
      description: 'Enter customer details through the prediction form.',
      icon: '👤',
    },
    {
      number: '02',
      title: 'Preprocessing',
      description: 'Prepare numerical and categorical input features.',
      icon: '⚙️',
    },
    {
      number: '03',
      title: 'ANN Model',
      description: 'The trained neural network analyzes the input.',
      icon: '🧠',
    },
    {
      number: '04',
      title: 'Prediction',
      description: 'Display the subscription result and probability.',
      icon: '📈',
    },
  ]

  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">

        <div className="about-hero-content">
          <span className="about-eyebrow">
            ABOUT THE PROJECT
          </span>

          <h1>
            Understanding
            <span> Bank Customer Behaviour</span>
          </h1>

          <p>
            An Artificial Neural Network based application that
            analyzes banking customer information and predicts
            the possibility of term deposit subscription.
          </p>

          <div className="about-hero-tags">
            <span>Deep Learning</span>
            <span>Artificial Neural Network</span>
            <span>Binary Classification</span>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="ann-visual">
            <div className="ann-orbit orbit-one"></div>
            <div className="ann-orbit orbit-two"></div>

            <div className="ann-core">
              <span>ANN</span>
              <small>NEURAL NETWORK</small>
            </div>

            <span className="ann-node node-one"></span>
            <span className="ann-node node-two"></span>
            <span className="ann-node node-three"></span>
            <span className="ann-node node-four"></span>
          </div>

          <div className="visual-caption">
            <span className="visual-caption-dot"></span>
            Intelligent Prediction System
          </div>
        </div>

      </section>

      {/* Project Overview */}
      <section className="about-overview">

        <div className="about-section-title">
          <span className="section-tag">PROJECT OVERVIEW</span>
          <h2>What is this project about?</h2>
          <p>
            Understanding the purpose behind Bank Marketing ANN.
          </p>
        </div>

        <div className="overview-grid">

          <div className="overview-main-card">
            <div className="overview-icon">🎯</div>

            <h3>Project Objective</h3>

            <p>
              The main objective is to predict whether a bank
              customer will subscribe to a term deposit based
              on their personal and campaign-related information.
              The model uses historical bank marketing data
              to learn customer patterns.
            </p>
          </div>

          <div className="overview-side-card">
            <div className="overview-icon">📂</div>

            <h3>Dataset</h3>

            <p>
              UCI Bank Marketing Dataset
            </p>

            <div className="overview-highlight">
              <strong>45,211</strong>
              <span>Customer records</span>
            </div>

            <div className="overview-divider"></div>

            <div className="overview-highlight">
              <strong>10</strong>
              <span>Input features used</span>
            </div>
          </div>

        </div>
      </section>

      {/* Technology Stack */}
      <section className="about-technologies">

        <div className="about-section-title">
          <span className="section-tag">TECHNOLOGY STACK</span>
          <h2>Built With Modern Technologies</h2>
          <p>
            Technologies used to develop the complete prediction system.
          </p>
        </div>

        <div className="technology-grid">
          {technologies.map((tech) => (
            <div className="technology-card" key={tech.number}>

              <div className="technology-top">
                <span className={`technology-icon ${tech.color}`}>
                  {tech.icon}
                </span>

                <span className="technology-number">
                  {tech.number}
                </span>
              </div>

              <span className="technology-category">
                {tech.category}
              </span>

              <h3>{tech.name}</h3>

              <p>{tech.description}</p>

            </div>
          ))}
        </div>
      </section>

      {/* Project Workflow */}
      <section className="about-workflow">

        <div className="about-section-title">
          <span className="section-tag">WORKFLOW</span>
          <h2>How The System Works</h2>
          <p>
            From customer information to final prediction.
          </p>
        </div>

        <div className="workflow-grid">

          {workflow.map((step, index) => (
            <div className="workflow-card" key={step.number}>

              <div className="workflow-top">
                <span className="workflow-number">
                  {step.number}
                </span>

                <span className="workflow-icon">
                  {step.icon}
                </span>
              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

              {index !== workflow.length - 1 && (
                <span className="workflow-arrow">→</span>
              )}

            </div>
          ))}

        </div>
      </section>

      {/* Final Information */}
      <section className="about-final-card">
        <div>
          <span className="about-eyebrow">
            BANKPREDICT
          </span>

          <h2>Data Driven. AI Powered.</h2>

          <p>
            Combining machine learning technologies and
            modern web development to create a customer
            subscription prediction application.
          </p>
        </div>

        <div className="final-ann-icon">
          AI
        </div>
      </section>

    </div>
  )
}

export default About
