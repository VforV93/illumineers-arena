import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LIMITLESS APPLICATIONS You may have any number of cards named Microbots in your deck. INSPIRED TECH When you play this item, chosen character gets -1 <STRENGTH> this turn for each item named Microbots you have in play.

export default class Microbots extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '167_AZS',
            internalName: 'microbots',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[LIMITLESS APPLICATIONS]', text: 'You may have any number of cards named Microbots in your deck.' });

        registrar.addWhenPlayedAbility({
            title: '[INSPIRED TECH] When you play this item, chosen character gets -1 <STRENGTH> this turn for each item named Microbots you have in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => {
                    const microbotsCount = context.player.getPlayItems().filter((item) => item.hasName('Microbots')).length;
                    return {
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -microbotsCount,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        })
                    };
                })
            }
        });
    }
}
