import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DaleMischievousRanger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '18_AZS',
            internalName: 'dale_mischievous ranger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[NUTS ABOUT PRANKS] When you play this character, you may put the top 3 cards of your deck into your discard to give chosen character -3 <STRENGTH> until the start of your next turn.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck({ amount: 3 }),
            ifYouDo: () => ({
                title: 'Give chosen character -3 <STRENGTH> until the start of your next turn.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                        target: context.target,
                        targetPlayer: context.source.owner,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -3,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    })),
                },
            }),
        });
    }
}
