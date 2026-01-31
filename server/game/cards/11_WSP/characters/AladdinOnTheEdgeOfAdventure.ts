import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AladdinOnTheEdgeOfAdventure extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_WSP',
            internalName: 'aladdin_on the edge of adventure'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[QUICK ON HIS FEET] Whenever you play an action, this character gains Evasive until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) => event.card.controller === context.source.controller && event.card.isAction()
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
            }))
        });
    }
}
