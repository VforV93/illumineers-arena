import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

export default class AngelExperiment624 extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_WSP',
            internalName: 'angel_experiment 624',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[UNTOUCHABLE] While you have no cards in your hand, this character gains Resist +2.',
            condition: (context) => !context.player.handZone.hasSomeCard({}),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
        });

        registrar.addActionAbility({ title: '[GOOD AIM] Once during your turn, you may choose and discard a card to deal 2 damage to chosen character.',
            limit: AbilityHelper.limit.perRound(1),
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                (context) => ({
                    target: context.player,
                    amount: 1
                })
            ),
            ifYouDo: {
                title: 'Deal 2 damage to chosen character',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                }
            } });
    }
}
