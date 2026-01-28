import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StegmuttClumsyDinosaur extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '79_WSP',
            internalName: 'stegmutt_clumsy dinosaur'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[WAKE OF DESTRUCTION] For each item card in your discard, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.discardZone.getCards({ type: CardType.Item }).length
        });

        registrar.addWhenPlayedAbility({
            title: '[COLLATERAL DAMAGE] When you play this character, you may put 3 item cards from your discard on the bottom of your deck in any order. If you do, deal 3 damage to chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 3,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Deal 3 damage to chosen character.',
                thenCondition: () => ifYouDoContext.target.length === 3,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 })
                }
            })
        });
    }
}
