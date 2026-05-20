import * as Contract from '../../utils/Contract';
import type { IBasicAbilityRegistrar } from '../AbilityRegistrationInterfaces';
import type { CardConstructor, ICardState } from '../Card';
import { registerStateBase } from '../../state/class-decorators';

// interface StandardAbilitySetupCard {
//     unpackConstructorArgs(...args: any[]): [unknown, { rules_text?: string | null }];
//     validateCardAbilities(abilities: unknown[], cardText?: string | null): void;
//     triggeredAbilities: unknown[];
//     hasImplementationFile: boolean;
//     _printedKeywords: { name: string; isFullyImplemented: boolean }[];
//     internalName: string;
// }

/** Mixin function that creates a version of the base class that is a Token. */
export function WithStandardAbilitySetup<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithStandardAbilitySetup extends BaseClass {
        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);

            // const card = this as unknown as StandardAbilitySetupCard;
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            this.callSetupWithRegistrar();
            this.validateCardAbilities(this.triggeredAbilities, cardData.rules_text);

            // if an implementation file is provided, enforce that all keywords requiring explicit setup have been set up
            if (this.hasImplementationFile) {
                const keywordsMissingImpl = this._printedKeywords.filter((keyword) => !keyword.isFullyImplemented);
                if (keywordsMissingImpl.length > 0) {
                    const missingKeywordNames = new Set(keywordsMissingImpl.map((keyword) => keyword.name));

                    Contract.fail(`Implementation for card ${this.internalName} is missing one or more required implementations for these keywords: '${Array.from(missingKeywordNames).join(', ')}'`);
                }
            }
        }

        /**
         * Create card abilities by calling subsequent methods with appropriate properties
         */
        protected callSetupWithRegistrar() {
            throw new Error('This method should be overridden in the subclass (such as CharacterCard) to set up card abilities with the correct ability registrar type.');
        }

        /**
         * Create card abilities by calling subsequent methods with appropriate properties
         */
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        protected setupCardAbilities(registrar?: IBasicAbilityRegistrar<this>) { }
    }

    return WithStandardAbilitySetup;
}
