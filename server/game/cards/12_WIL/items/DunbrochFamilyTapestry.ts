import AbilityHelper from '../../../AbilityHelper';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayItemAction } from '../../../actions/PlayItemAction';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Torn Apart\ This item enters play exerted. \Mend the Bond\ {E}, Banish this item — Each player shuffles all character cards from their discard into their deck.

export default class DunbrochFamilyTapestry extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '67_WIL',
            internalName: 'dunbroch family tapestry',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayItemAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }

    // TODO: check the moveToBottom and shuffle work and why message are super ugly!
    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[Torn Apart]', text: 'This item enters play exerted.' });
        registrar.addActionAbility({
            title: '[Mend the Bond] <EXERT>, Banish this item — Each player shuffles all character cards from their discard into their deck.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const myChars = context.player.getDiscardCards({ condition: (c) => c.isCharacter() });
                const opChars = context.player.opponent.getDiscardCards({ condition: (c) => c.isCharacter() });
                return [
                    AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: myChars, shuffle: true }),
                    AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: opChars, shuffle: true })
                ];
            }),
        });
    }
}
