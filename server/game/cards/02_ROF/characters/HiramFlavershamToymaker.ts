import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ARTIFICER When you play this character and whenever he quests, you may banish one of your items to draw 2 cards.
// flavor_text: His creations are even more wondrous with the Illuminary's resources at his fingertips.

export default class HiramFlavershamToymaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '149_ROF',
            internalName: 'hiram flaversham_toymaker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[ARTIFICER]',
            text: 'When you play this character and whenever he quests, you may banish one of your items to draw 2 cards.'
        });

        registrar.addWhenPlayedAbility({
            title: '[ARTIFICER] When you play this character, you may banish one of your items to draw 2 cards.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.defeat(),
                    AbilityHelper.immediateEffects.draw({ amount: 2 }),
                ]),
            },
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[ARTIFICER] Whenever this character quests, you may banish one of your items to draw 2 cards.',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                activePromptTitle: 'Choose an item to banish.',
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: RelativePlayer.Self,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.defeat(),
                    AbilityHelper.immediateEffects.draw({ amount: 2 }),
                ]),
            }),
        });
    }
}
