import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 ... ALL FIRED UP Whenever you play another character, they gain Rush, Reckless, and Evasive this turn.
export default class MushuYourWorstNightmare extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '142_JAF',
            internalName: 'mushu_your worst nightmare',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ALL FIRED UP] Whenever you play another character, they gain Rush, Reckless, and Evasive this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.owner &&
                    event.card.isCharacter() &&
                    event.card !== context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: [context.event.card],
                effect: [
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush }),
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                ],
            })),
        });
    }
}
