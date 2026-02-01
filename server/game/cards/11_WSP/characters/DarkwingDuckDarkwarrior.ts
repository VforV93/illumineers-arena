import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DarkwingDuckDarkwarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '188_WSP',
            internalName: 'darkwing duck_darkwarrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[INSTA-ARMOR] During your turn, whenever an item is banished, this character gains Resist +1 until the start of your next turn.',
            when: {
                onCardBanished: (event, context) =>
                    event.player === context.player &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.isItem()
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
            }))
        });
    }
}
