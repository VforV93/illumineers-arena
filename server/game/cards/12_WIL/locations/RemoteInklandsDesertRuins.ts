import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RemoteInklandsDesertRuins extends LocationCard {
    protected override getImplementationId () {
        return { id: '135_WIL', internalName: 'remote inklands_desert ruins' };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Eroding Winds] At the start of your turn, put the top card of your deck into your discard.',
            when: { onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner },
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck((context) => ({
                target: context.player,
                amount: 1,
            })),
        });
        registrar.addConstantAbility({
            title: '[Successful Expedition] Characters get +2 <STRENGTH> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
