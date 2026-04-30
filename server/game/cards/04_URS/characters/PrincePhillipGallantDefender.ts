import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (engine-handled) BEST DEFENSE Whenever one of your characters is chosen for Support, they gain Resist +1 this turn.

export default class PrincePhillipGallantDefender extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '152_URS',
            internalName: 'prince phillip_gallant defender',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // Support keyword is handled by the engine via JSON keywords array.
        registrar.addTriggeredAbility({
            title: '[BEST DEFENSE] Whenever one of your characters is chosen for Support, they gain Resist +1 this turn.',
            when: {
                [EventName.OnSupportChosen]: (event, context) =>
                    event.supportedCharacter?.owner === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.event.supportedCharacter,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
            })),
        });
    }
}
